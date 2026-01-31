import requests
import sys

try:
    print("Testing /api/cities...")
    r = requests.get('http://localhost:5000/api/cities')
    if r.status_code == 200:
        cities = r.json()
        print(f"Success! Found {len(cities)} cities.")
    else:
        print(f"Failed /api/cities: {r.status_code}")

    print("\nTesting /api/hotspots...")
    r = requests.get('http://localhost:5000/api/hotspots')
    if r.status_code == 200:
        hotspots = r.json()
        print(f"Success! Found {len(hotspots)} hotspots.")
    else:
        print(f"Failed /api/hotspots: {r.status_code}")

except Exception as e:
    print(f"Error connecting to backend: {e}")
