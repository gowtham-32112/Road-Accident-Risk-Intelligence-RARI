import pandas as pd
import os

DATA_PATH = os.path.join(os.path.dirname(os.path.dirname(__file__)), 'data', 'accidents_2019.csv')

def load_data():
    """
    Loads and preprocesses the accidents dataset.
    Returns:
        pd.DataFrame: Cleaned dataframe
    """
    if not os.path.exists(DATA_PATH):
        raise FileNotFoundError(f"Dataset not found at {DATA_PATH}")

    df = pd.read_csv(DATA_PATH)
    
    # Remove 'Total' row if present
    df = df[df['States/UTs'] != 'Total']
    
    # Normalize Headers based on the provided CSV structure
    # We will map complex headers to simple keys for the API
    # Example: 'T-Junction - Total number of Accidents - Numbers' -> 't_junction_accidents'
    
    # Let's inspect columns to be sure, but based on user prompt:
    # "T-Junction - Total number of Accidents - Numbers" likely maps to junction stats
    
    # Clean column names logic:
    # 1. Lowercase
    # 2. distinct junction types
    
    # We will rename specific columns relevant to our features
    # Note: The CSV has many columns. We'll pick the key ones.
    
    rename_map = {
        'States/UTs': 'city',
        'Total - Total number of Accidents': 'total_accidents',
        'Total - Persons Killed': 'persons_killed',
        'Total - Persons Injured - Total Injured': 'persons_injured',
        
        # Junction Specifics - Accidents
        'T-Junction - Total number of Accidents - Numbers': 't_junction_accidents',
        'Y-Junction - Total number of Accidents': 'y_junction_accidents',
        'Four arm Junction - Total number of Accidents': 'four_arm_junction_accidents',
        'Staggered Junction - Total number of Accidents': 'staggered_junction_accidents',
        'Round about Junction - Total number of Accidents': 'roundabout_accidents',
        'Others - Total number of Accidents': 'others_accidents',
        
        # Junction Specifics - Fatalities (for insights)
        'T-Junction - Persons Killed - Numbers': 't_junction_deaths',
        'Y-Junction - Persons Killed': 'y_junction_deaths',
        'Four arm Junction - Persons Killed': 'four_arm_junction_deaths',
        'Staggered Junction - Persons Killed': 'staggered_junction_deaths',
        'Round about Junction - Persons Killed': 'roundabout_deaths',
        'Others - Persons Killed': 'others_deaths'
    }
    
    # Only keep standardized columns + raw ones if needed? 
    # Let's rename what we can match
    df.rename(columns=rename_map, inplace=True)
    
    # Handle NA/NaN - fill with 0 for numerical stats
    numeric_cols = [
        'total_accidents', 'persons_killed', 'persons_injured',
        't_junction_accidents', 'y_junction_accidents', 'four_arm_junction_accidents',
        'staggered_junction_accidents', 'roundabout_accidents', 'others_accidents',
        't_junction_deaths', 'y_junction_deaths', 'four_arm_junction_deaths',
        'staggered_junction_deaths', 'roundabout_deaths', 'others_deaths'
    ]
    
    for col in numeric_cols:
        if col in df.columns:
            df[col] = pd.to_numeric(df[col], errors='coerce').fillna(0)
            
    # Add Mock Coordinates (Latitude/Longitude) for these Indian cities
    # Since we don't have a geocoder service, we'll hardcode/lookup common matches
    # This is critical for the map visualization
    
    coords = {
        "Agra": (27.1767, 78.0081),
        "Ahmedabad": (23.0225, 72.5714),
        "Allahabad(Prayagraj)": (25.4358, 81.8463),
        "Amritsar": (31.6340, 74.8723),
        "Asansol Durgapur": (23.6830, 86.9633), # Approx Asansol
        "Aurangabad": (19.8762, 75.3433),
        "Bengaluru": (12.9716, 77.5946),
        "Bhopal": (23.2599, 77.4126),
        "Chandigarh": (30.7333, 76.7794),
        "Coimbatore": (11.0168, 76.9558),
        "Chennai": (13.0827, 80.2707),
        "Delhi": (28.7041, 77.1025),
        "Dhanbad": (23.7957, 86.4304),
        "Faridabad": (28.4089, 77.3178),
        "Ghaziabad": (28.6692, 77.4538),
        "Gwalior": (26.2183, 78.1828),
        "Hyderabad": (17.3850, 78.4867),
        "Indore": (22.7196, 75.8577),
        "Jabalpur": (23.1815, 79.9864),
        "Jaipur": (26.9124, 75.7873),
        "Jamshedpur": (22.8046, 86.2029),
        "Jodhpur": (26.2389, 73.0243),
        "Kannur": (11.8745, 75.3704),
        "Kanpur": (26.4499, 80.3319),
        "Khozikode": (11.2588, 75.7804), # Kozhikode
        "Kochi": (9.9312, 76.2673),
        "Kolkata": (22.5726, 88.3639),
        "Kollam": (8.8932, 76.6141),
        "Kota": (25.2138, 75.8648),
        "Lucknow": (26.8467, 80.9462),
        "Ludhiana": (30.9010, 75.8573),
        "Madurai": (9.9252, 78.1198),
        "Mallapuram": (11.0510, 76.0711), # Malappuram
        "Meerut": (28.9845, 77.7064),
        "Mumbai": (19.0760, 72.8777),
        "Nagpur": (21.1458, 79.0882),
        "Nashik": (19.9975, 73.7898),
        "Patna": (25.5941, 85.1376),
        "Pune": (18.5204, 73.8567),
        "Raipur": (21.2514, 81.6296),
        "Rajkot": (22.3039, 70.8022),
        "Srinagar": (34.0837, 74.7973),
        "Surat": (21.1702, 72.8311),
        "Thiruvanthapuram": (8.5241, 76.9366),
        "Thrissur": (10.5276, 76.2144),
        "Tiruchirapalli": (10.7905, 78.7047),
        "Vadodra": (22.3072, 73.1812), # Vadodara
        "Varanasi": (25.3176, 82.9739),
        "Vijaywada city": (16.5062, 80.6480), # Vijayawada
        "Vizaq": (17.6868, 83.2185) # Visakhapatnam
    }
    
    def get_lat(city):
        return coords.get(city, (None, None))[0]
    
    def get_lon(city):
        return coords.get(city, (None, None))[1]
        
    df['latitude'] = df['city'].apply(get_lat)
    df['longitude'] = df['city'].apply(get_lon)
    
    return df

if __name__ == "__main__":
    try:
        data = load_data()
        print("Data Loaded Successfully", len(data), "cities")
        print(data[['city', 'total_accidents']].head())
    except Exception as e:
        print(e)
