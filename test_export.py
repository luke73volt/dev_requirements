#!/usr/bin/env python3
"""
Script di test per l'endpoint di export delle risposte
Testa se l'errore 500 è stato risolto
"""

import requests
import json

def test_export_endpoint():
    """Testa l'endpoint di export per il questionario ID 2"""
    base_url = "http://127.0.0.1:5001"
    
    # Test endpoint export
    export_url = f"{base_url}/api/surveys/2/responses/export"
    
    print("🧪 Testing export endpoint...")
    print(f"URL: {export_url}")
    
    try:
        response = requests.get(export_url)
        
        print(f"Status Code: {response.status_code}")
        print(f"Headers: {dict(response.headers)}")
        
        if response.status_code == 200:
            print("✅ SUCCESS: Export endpoint is working!")
            data = response.json()
            print(f"📊 Export data structure:")
            print(f"  - Survey ID: {data.get('survey_id')}")
            print(f"  - Title: {data.get('title')}")
            print(f"  - Total responses: {data.get('total_responses')}")
            print(f"  - Exported at: {data.get('exported_at')}")
            
            if data.get('responses'):
                print(f"  - First response structure:")
                first_response = data['responses'][0]
                print(f"    * Response ID: {first_response.get('id')}")
                print(f"    * Answers count: {len(first_response.get('answers', []))}")
                
        elif response.status_code == 404:
            print("⚠️  Survey not found (404) - questo è normale se il questionario non esiste")
            
        elif response.status_code == 500:
            print("❌ ERROR: Still getting 500 error")
            print(f"Response text: {response.text}")
            
        else:
            print(f"⚠️  Unexpected status code: {response.status_code}")
            print(f"Response text: {response.text}")
            
    except requests.exceptions.ConnectionError:
        print("❌ ERROR: Cannot connect to server. Make sure Flask is running on port 5001")
    except Exception as e:
        print(f"❌ ERROR: {e}")

if __name__ == "__main__":
    test_export_endpoint()
