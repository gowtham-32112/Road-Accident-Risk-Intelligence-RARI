import random

# Offsets to simulate locations around a city center (approx 1-5km radius)
# 0.01 deg lat is approx 1.1km
OFFSETS = [
    (0.012, 0.005), (-0.008, 0.015), (0.020, -0.010), (-0.015, -0.015),
    (0.005, 0.025), (-0.025, 0.005), (0.000, 0.030), (0.030, 0.000)
]

TYPES = ["Black Spot", "Blind Turn", "Narrow Bridge", "Pothole Zone", "Unmarked Junction"]
SEVERITIES = ["High", "Critical", "Moderate"]

def generate_city_hotspots(city_name, center_lat, center_lng, risk_score):
    """
    Generates a list of specific 'hotspot' points around a city based on its risk score.
    Higher risk score = more hotspots.
    """
    if not center_lat or not center_lng:
        return []
        
    num_points = int(risk_score / 15) + 1  # 30 score -> 3 points, 90 score -> 7 points
    points = []
    
    available_offsets = OFFSETS[:]
    random.shuffle(available_offsets)
    
    for i in range(min(num_points, len(available_offsets))):
        lat_off, lng_off = available_offsets[i]
        
        # Add some random jitter
        jitter_lat = random.uniform(-0.002, 0.002)
        jitter_lng = random.uniform(-0.002, 0.002)
        
        severity = "Critical" if risk_score > 70 else random.choice(SEVERITIES)
        
        hotspot = {
            "id": f"{city_name[:3].upper()}-{i+100}",
            "type": random.choice(TYPES),
            "severity": severity,
            "lat": center_lat + lat_off + jitter_lat,
            "lng": center_lng + lng_off + jitter_lng,
            "description": f"Frequent accidents reported at {random.choice(['Main Rd', 'Ring Rd', 'NH-48', 'City Square'])}"
        }
        points.append(hotspot)
        
    return points
