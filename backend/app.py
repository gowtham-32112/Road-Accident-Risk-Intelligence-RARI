from flask import Flask, jsonify, request
from flask_cors import CORS
from data_loader import load_data
from analytics import add_risk_metrics, get_city_analytics
from hotspots_data import generate_city_hotspots
import math

app = Flask(__name__)
CORS(app)

# Load and Prep Data Globaly
try:
    df = load_data()
    df = add_risk_metrics(df)
    print("Data Engine Initialized.")
except Exception as e:
    print(f"Error initializing data engine: {e}")
    df = None

@app.route('/api/cities', methods=['GET'])
def get_cities():
    if df is None: return jsonify({"error": "Data not loaded"}), 500
    
    cities = []
    for _, row in df.iterrows():
        cities.append({
            "name": row['city'],
            "lat": row['latitude'],
            "lng": row['longitude'],
            "risk_score": row['risk_score'],
            "risk_category": row['risk_category']
        })
    return jsonify(cities)

@app.route('/api/hotspots', methods=['GET'])
def get_all_hotspots():
    if df is None: return jsonify([]), 500
    
    all_hotspots = []
    for _, row in df.iterrows():
        # Generate on the fly based on current stats
        # In a real app, this would come from a database
        points = generate_city_hotspots(row['city'], row['latitude'], row['longitude'], row['risk_score'])
        all_hotspots.extend(points)
        
    return jsonify(all_hotspots)

@app.route('/api/city/<city_name>', methods=['GET'])
def get_city_details(city_name):
    if df is None: return jsonify({"error": "Data not loaded"}), 500
    
    stats = get_city_analytics(df, city_name)
    if stats:
        return jsonify(stats)
    return jsonify({"error": "City not found"}), 404

def haversine(lat1, lon1, lat2, lon2):
    R = 6371  # km
    dlat = math.radians(lat2 - lat1)
    dlon = math.radians(lon2 - lon1)
    a = math.sin(dlat / 2) * math.sin(dlat / 2) + \
        math.cos(math.radians(lat1)) * math.cos(math.radians(lat2)) * \
        math.sin(dlon / 2) * math.sin(dlon / 2)
    c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))
    return R * c

@app.route('/api/route-risk', methods=['POST'])
def analyze_route():
    data = request.json
    start_city = data.get('start')
    end_city = data.get('end')
    
    if not start_city or not end_city:
        return jsonify({"error": "Start and End cities required"}), 400
        
    start_stats = get_city_analytics(df, start_city)
    end_stats = get_city_analytics(df, end_city)
    
    if not start_stats or not end_stats:
        return jsonify({"error": "One or more cities not found in database"}), 404
    
    # Simple Route Logic: Identify Risk along the path
    # In a real app, we'd query a routing engine API (Google/Mapbox).
    # Here, we will just return the stats for the two cities and 
    # find any other high-risk cities that are geographically "between" them
    # to simulate checking a route.
    
    path_cities = [start_stats, end_stats]
    
    # Check for intermediate risky cities (simple bounding box check)
    lat_min = min(start_stats['coordinates']['lat'], end_stats['coordinates']['lat'])
    lat_max = max(start_stats['coordinates']['lat'], end_stats['coordinates']['lat'])
    lng_min = min(start_stats['coordinates']['lng'], end_stats['coordinates']['lng'])
    lng_max = max(start_stats['coordinates']['lng'], end_stats['coordinates']['lng'])
    
    # Add buffer
    lat_min -= 0.5; lat_max += 0.5
    lng_min -= 0.5; lng_max += 0.5
    
    intermediate_risks = []
    
    for _, row in df.iterrows():
        name = row['city']
        if name == start_city or name == end_city: continue
        
        lat = row['latitude']
        lng = row['longitude']
        
        if lat and lng and lat_min <= lat <= lat_max and lng_min <= lng <= lng_max:
             # Basic check: is it roughly on the line? (Optional refinement)
             # For now, just include if it's high risk inside the bounding box
             if row['risk_category'] == 'High Risk':
                 intermediate_risks.append({
                     "city": name,
                     "risk_score": row['risk_score'],
                     "lat": lat,
                     "lng": lng
                 })

    # Calculate Total Route Risk
    avg_risk = (start_stats['risk_score'] + end_stats['risk_score']) / 2
    
    # "Safe Route" suggestion logic (Mocked)
    suggestion = "Standard Route"
    if avg_risk > 60:
        suggestion = "Caution: High Risk Cities on Route. Consider daylight travel."
        
    return jsonify({
        "route": {
            "start": start_stats,
            "end": end_stats,
            "intermediate_high_risk_cities": intermediate_risks
        },
        "summary": {
            "average_risk_score": avg_risk,
            "recommendation": suggestion
        }
    })

@app.route('/api/analyze-path', methods=['POST'])
def analyze_path():
    data = request.json
    path_points = data.get('path', []) # List of [lat, lng]
    
    if not path_points or df is None:
        return jsonify({"risk_zones": [], "summary": "No path data"}), 400

    risk_zones = []
    
    # Filter only risky cities to check against
    risky_cities = df[df['risk_score'] > 30] 
    
    # Threshold distance in degrees (approx 0.1 deg ~= 11km)
    THRESHOLD = 0.15 
    
    found_cities = set()
    
    # Naive check: For each risky city, is it close to ANY point in the path?
    # Optimization: path_points might be large (100s). 
    # We step through path_points with a stride to reduce checks.
    stride = max(1, len(path_points) // 50) 
    
    for _, city in risky_cities.iterrows():
        c_lat, c_lng = city['latitude'], city['longitude']
        
        for i in range(0, len(path_points), stride):
            p_lat, p_lng = path_points[i]
            
            # Simple Euclidean distance for speed (sufficient for local proximity)
            dist = math.sqrt((c_lat - p_lat)**2 + (c_lng - p_lng)**2)
            
            if dist < THRESHOLD:
                if city['city'] not in found_cities:
                    found_cities.add(city['city'])
                    risk_zones.append({
                        "name": city['city'],
                        "risk_score": city['risk_score'],
                        "risk_category": city['risk_category'],
                        "lat": c_lat,
                        "lng": c_lng,
                        "description": f"High accident rate area. Risk Score: {city['risk_score']}",
                        "fatalities": int(city['persons_killed'])
                    })
                break
                
    # Calculate aggregate risk of the route
    avg_score = 0
    if risk_zones:
        avg_score = sum(z['risk_score'] for z in risk_zones) / len(risk_zones)
        
    summary = {
        "total_risk_zones": len(risk_zones),
        "average_route_risk": round(avg_score, 1),
        "recommendation": "Route passes through multiple high-risk zones. Drive with caution." if avg_score > 50 else "Route is relatively safe."
    }
    
    return jsonify({"risk_zones": risk_zones, "summary": summary})

if __name__ == '__main__':
    app.run(debug=True, port=5000)
