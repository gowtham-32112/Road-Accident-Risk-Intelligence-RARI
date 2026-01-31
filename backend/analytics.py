import pandas as pd
import numpy as np

def calculate_risk_score(row):
    """
    Risk Score = 0.4 * (Total Accidents Norm)
               + 0.3 * (Persons Killed Norm)
               + 0.2 * (Persons Injured Norm)
               + 0.1 * (High-risk Junction Weight)
    """
    # Note: This should be applied to the dataframe after normalization
    # but for a single row access, we need global max values.
    # We will compute this efficiently in the batch processing.
    return 0.0 # Placeholder, logic moved to 'add_risk_scores'

def add_risk_metrics(df):
    """
    Enriches the dataframe with Risk Score and Category
    """
    # Normalize columns (0-1 scale)
    max_accidents = df['total_accidents'].max()
    max_killed = df['persons_killed'].max()
    max_injured = df['persons_injured'].max()
    
    # Avoid division by zero
    if max_accidents == 0: max_accidents = 1
    if max_killed == 0: max_killed = 1
    if max_injured == 0: max_injured = 1
    
    norm_acc = df['total_accidents'] / max_accidents
    norm_killed = df['persons_killed'] / max_killed
    norm_injured = df['persons_injured'] / max_injured
    
    # Calculate simple junction weight (ratio of fatal junction accidents vs total)
    # This is a proxy: (T-Junction Fatal + 4-Arm Fatal) / Total Killed
    # If 0 kills, weight is 0
    junction_risk = (df['t_junction_deaths'] + df['four_arm_junction_deaths']) / df['persons_killed']
    junction_risk = junction_risk.fillna(0)
    
    # Formula
    df['risk_score_val'] = (0.4 * norm_acc) + (0.3 * norm_killed) + (0.2 * norm_injured) + (0.1 * junction_risk)
    
    # Scale to 0-100
    df['risk_score'] = (df['risk_score_val'] * 100).round(1)
    
    # Categorize
    def get_category(score):
        if score <= 30: return 'Safe'
        if score <= 60: return 'Moderate'
        return 'High Risk'
        
    df['risk_category'] = df['risk_score'].apply(get_category)
    return df

def generate_recommendations(city_row):
    """
    Generates text recommendations based on the highest accident contributors.
    """
    recs = []
    
    # Check Junctions
    junctions = {
        'T-Junction': city_row.get('t_junction_accidents', 0),
        'Y-Junction': city_row.get('y_junction_accidents', 0),
        '4-Arm Junction': city_row.get('four_arm_junction_accidents', 0),
        'Roundabout': city_row.get('roundabout_accidents', 0)
    }
    
    # Find most dangerous junction
    dangerous_junction = max(junctions, key=junctions.get)
    if junctions[dangerous_junction] > 0:
        if dangerous_junction == 'Roundabout':
            recs.append("High accident rate at Roundabouts. Suggest reviewing signage and right-of-way rules.")
        elif dangerous_junction == '4-Arm Junction':
            recs.append("Critical issues at 4-Arm Junctions. Consider installing traffic lights or roundabouts.")
        else:
            recs.append(f"Focus safety improvements on {dangerous_junction}s due to high accident frequency.")

    # High Fatality Ratio
    if city_row['persons_killed'] > 0 and (city_row['persons_killed'] / city_row['total_accidents'] > 0.3):
        recs.append("High fatality-to-accident ratio detected. Prioritize emergency response times and trauma care access.")
        
    return recs

def get_city_analytics(df, city_name):
    city_data = df[df['city'].str.lower() == city_name.lower()]
    if city_data.empty:
        return None
        
    row = city_data.iloc[0]
    
    recs = generate_recommendations(row)
    
    stats = {
        "city": row['city'],
        "total_accidents": int(row['total_accidents']),
        "persons_killed": int(row['persons_killed']),
        "persons_injured": int(row['persons_injured']),
        "risk_score": float(row['risk_score']),
        "risk_category": row['risk_category'],
        "recommendations": recs,
        "junction_stats": {
            "T-Junction": int(row.get('t_junction_accidents', 0)),
            "Y-Junction": int(row.get('y_junction_accidents', 0)),
            "4-Arm": int(row.get('four_arm_junction_accidents', 0)),
            "Roundabout": int(row.get('roundabout_accidents', 0)),
            "Others": int(row.get('others_accidents', 0))
        },
        "coordinates": {
            "lat": row['latitude'],
            "lng": row['longitude']
        }
    }
    return stats
