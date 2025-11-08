#!/usr/bin/env python3
"""
Simple API Test Script
Tests if the BCM API is working and returning transaction data
"""

import requests
import json

def test_api():
    print("🧪 Testing BCM API...")
    
    # Test health endpoint
    try:
        health_response = requests.get('http://localhost:8000/api/health/')
        print(f"✅ Health endpoint: {health_response.status_code}")
        if health_response.ok:
            print(f"   Response: {health_response.json()}")
    except Exception as e:
        print(f"❌ Health endpoint failed: {e}")
    
    # Test transactions endpoint
    try:
        transactions_response = requests.get('http://localhost:8000/api/transactions/')
        print(f"✅ Transactions endpoint: {transactions_response.status_code}")
        if transactions_response.ok:
            data = transactions_response.json()
            print(f"   Total transactions: {data.get('count', 0)}")
            if data.get('results'):
                print(f"   Latest transaction: {data['results'][0]}")
        else:
            print(f"   Error response: {transactions_response.text}")
    except Exception as e:
        print(f"❌ Transactions endpoint failed: {e}")
    
    # Test database directly via API
    try:
        latest_response = requests.get('http://localhost:8000/api/transactions/latest/')
        print(f"✅ Latest transaction endpoint: {latest_response.status_code}")
        if latest_response.ok:
            data = latest_response.json()
            print(f"   Latest: {data}")
    except Exception as e:
        print(f"❌ Latest transaction endpoint failed: {e}")

if __name__ == "__main__":
    test_api()












