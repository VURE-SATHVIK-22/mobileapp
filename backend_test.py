#!/usr/bin/env python3
"""
Blue Carbon Digital Twin API Test Suite
Tests all backend endpoints for the Blue Carbon Digital Twin application
"""

import requests
import json
import uuid
from datetime import datetime
import sys

# Get backend URL from environment
BACKEND_URL = "https://carbon-twin.preview.emergentagent.com/api"

class BlueCarbonAPITester:
    def __init__(self):
        self.base_url = BACKEND_URL
        self.session = requests.Session()
        self.test_plantation_id = None
        self.results = {
            "passed": 0,
            "failed": 0,
            "errors": []
        }
    
    def log_result(self, test_name, success, message="", response=None):
        """Log test results"""
        status = "✅ PASS" if success else "❌ FAIL"
        print(f"{status}: {test_name}")
        if message:
            print(f"   {message}")
        if response and not success:
            print(f"   Response: {response.status_code} - {response.text[:200]}")
        
        if success:
            self.results["passed"] += 1
        else:
            self.results["failed"] += 1
            self.results["errors"].append(f"{test_name}: {message}")
        print()
    
    def test_health_check(self):
        """Test GET /api/ - Health check endpoint"""
        print("🔍 Testing Health Check Endpoint...")
        try:
            response = self.session.get(f"{self.base_url}/")
            
            if response.status_code == 200:
                data = response.json()
                if "message" in data and "Blue Carbon" in data["message"]:
                    self.log_result("Health Check", True, f"API Info: {data}")
                else:
                    self.log_result("Health Check", False, "Invalid response format", response)
            else:
                self.log_result("Health Check", False, f"HTTP {response.status_code}", response)
                
        except Exception as e:
            self.log_result("Health Check", False, f"Exception: {str(e)}")
    
    def test_create_plantation(self):
        """Test POST /api/plantations - Create plantation"""
        print("🔍 Testing Create Plantation Endpoint...")
        
        # Test data from review request
        plantation_data = {
            "name": "Test Mangrove Site",
            "species": "Mangrove", 
            "count": 100,
            "area": 5000,
            "latitude": 13.0827,
            "longitude": 80.2707,
            "accuracy": 10,
            "photos": [{
                "id": "photo1",
                "uri": "test://photo1.jpg", 
                "base64": "fake_base64_data",
                "timestamp": "2024-01-20T10:00:00Z"
            }],
            "owner": "Test User",
            "planting_date": "2024-01-15",
            "carbon_estimate": 12.5
        }
        
        try:
            response = self.session.post(
                f"{self.base_url}/plantations",
                json=plantation_data,
                headers={"Content-Type": "application/json"}
            )
            
            if response.status_code == 200:
                data = response.json()
                if "id" in data and data["name"] == plantation_data["name"]:
                    self.test_plantation_id = data["id"]  # Store for later tests
                    self.log_result("Create Plantation", True, f"Created plantation with ID: {data['id']}")
                else:
                    self.log_result("Create Plantation", False, "Invalid response format", response)
            else:
                self.log_result("Create Plantation", False, f"HTTP {response.status_code}", response)
                
        except Exception as e:
            self.log_result("Create Plantation", False, f"Exception: {str(e)}")
    
    def test_get_plantations(self):
        """Test GET /api/plantations - List all plantations"""
        print("🔍 Testing Get All Plantations Endpoint...")
        
        try:
            response = self.session.get(f"{self.base_url}/plantations")
            
            if response.status_code == 200:
                data = response.json()
                if isinstance(data, list):
                    self.log_result("Get All Plantations", True, f"Retrieved {len(data)} plantations")
                else:
                    self.log_result("Get All Plantations", False, "Response is not a list", response)
            else:
                self.log_result("Get All Plantations", False, f"HTTP {response.status_code}", response)
                
        except Exception as e:
            self.log_result("Get All Plantations", False, f"Exception: {str(e)}")
    
    def test_get_specific_plantation(self):
        """Test GET /api/plantations/{id} - Get specific plantation"""
        print("🔍 Testing Get Specific Plantation Endpoint...")
        
        if not self.test_plantation_id:
            self.log_result("Get Specific Plantation", False, "No plantation ID available from create test")
            return
        
        try:
            response = self.session.get(f"{self.base_url}/plantations/{self.test_plantation_id}")
            
            if response.status_code == 200:
                data = response.json()
                if "id" in data and data["id"] == self.test_plantation_id:
                    self.log_result("Get Specific Plantation", True, f"Retrieved plantation: {data['name']}")
                else:
                    self.log_result("Get Specific Plantation", False, "Invalid plantation data", response)
            elif response.status_code == 404:
                self.log_result("Get Specific Plantation", False, "Plantation not found", response)
            else:
                self.log_result("Get Specific Plantation", False, f"HTTP {response.status_code}", response)
                
        except Exception as e:
            self.log_result("Get Specific Plantation", False, f"Exception: {str(e)}")
    
    def test_ai_verification(self):
        """Test POST /api/verify - AI verification endpoint"""
        print("🔍 Testing AI Verification Endpoint...")
        
        # Use test plantation ID if available, otherwise use a test ID
        plantation_id = self.test_plantation_id or "test-plantation-id"
        
        verification_data = {
            "plantation_id": plantation_id,
            "photos": ["base64_image_data_1", "base64_image_data_2"], 
            "species": "Mangrove",
            "metadata": {"area": 5000, "count": 100}
        }
        
        try:
            response = self.session.post(
                f"{self.base_url}/verify",
                json=verification_data,
                headers={"Content-Type": "application/json"}
            )
            
            if response.status_code == 200:
                data = response.json()
                required_fields = ["plantation_id", "species_detected", "confidence", "health_status"]
                
                if all(field in data for field in required_fields):
                    confidence = data.get("confidence", 0)
                    health_status = data.get("health_status", "")
                    
                    self.log_result("AI Verification", True, 
                                  f"Species: {data['species_detected']}, "
                                  f"Confidence: {confidence}%, "
                                  f"Health: {health_status}")
                else:
                    self.log_result("AI Verification", False, "Missing required fields in response", response)
            else:
                self.log_result("AI Verification", False, f"HTTP {response.status_code}", response)
                
        except Exception as e:
            self.log_result("AI Verification", False, f"Exception: {str(e)}")
    
    def test_plantation_stats(self):
        """Test GET /api/stats - Get plantation statistics"""
        print("🔍 Testing Plantation Stats Endpoint...")
        
        try:
            response = self.session.get(f"{self.base_url}/stats")
            
            if response.status_code == 200:
                data = response.json()
                required_fields = ["total_plantations", "verified_plantations", "total_carbon_estimate"]
                
                if all(field in data for field in required_fields):
                    self.log_result("Plantation Stats", True, 
                                  f"Total: {data['total_plantations']}, "
                                  f"Verified: {data['verified_plantations']}, "
                                  f"Carbon: {data['total_carbon_estimate']}")
                else:
                    self.log_result("Plantation Stats", False, "Missing required fields in response", response)
            else:
                self.log_result("Plantation Stats", False, f"HTTP {response.status_code}", response)
                
        except Exception as e:
            self.log_result("Plantation Stats", False, f"Exception: {str(e)}")
    
    def test_plantation_crud_operations(self):
        """Test additional CRUD operations"""
        print("🔍 Testing Additional CRUD Operations...")
        
        if not self.test_plantation_id:
            print("⚠️  Skipping CRUD tests - no plantation ID available")
            return
        
        # Test UPDATE operation
        try:
            update_data = {
                "name": "Updated Test Mangrove Site",
                "species": "Mangrove", 
                "count": 150,  # Updated count
                "area": 5000,
                "latitude": 13.0827,
                "longitude": 80.2707,
                "owner": "Test User",
                "planting_date": "2024-01-15",
                "carbon_estimate": 15.0  # Updated estimate
            }
            
            response = self.session.put(
                f"{self.base_url}/plantations/{self.test_plantation_id}",
                json=update_data,
                headers={"Content-Type": "application/json"}
            )
            
            if response.status_code == 200:
                data = response.json()
                if data["count"] == 150 and data["carbon_estimate"] == 15.0:
                    self.log_result("Update Plantation", True, "Plantation updated successfully")
                else:
                    self.log_result("Update Plantation", False, "Update data not reflected", response)
            else:
                self.log_result("Update Plantation", False, f"HTTP {response.status_code}", response)
                
        except Exception as e:
            self.log_result("Update Plantation", False, f"Exception: {str(e)}")
    
    def run_all_tests(self):
        """Run all API tests"""
        print("🚀 Starting Blue Carbon Digital Twin API Tests")
        print(f"🌐 Backend URL: {self.base_url}")
        print("=" * 60)
        
        # Run tests in logical order
        self.test_health_check()
        self.test_create_plantation()
        self.test_get_plantations()
        self.test_get_specific_plantation()
        self.test_ai_verification()
        self.test_plantation_stats()
        self.test_plantation_crud_operations()
        
        # Print summary
        print("=" * 60)
        print("📊 TEST SUMMARY")
        print(f"✅ Passed: {self.results['passed']}")
        print(f"❌ Failed: {self.results['failed']}")
        total_tests = self.results['passed'] + self.results['failed']
        if total_tests > 0:
            print(f"📈 Success Rate: {(self.results['passed'] / total_tests * 100):.1f}%")
        
        if self.results['errors']:
            print("\n🚨 FAILED TESTS:")
            for error in self.results['errors']:
                print(f"   • {error}")
        
        return self.results['failed'] == 0

if __name__ == "__main__":
    tester = BlueCarbonAPITester()
    success = tester.run_all_tests()
    
    if not success:
        sys.exit(1)
    else:
        print("\n🎉 All tests passed!")