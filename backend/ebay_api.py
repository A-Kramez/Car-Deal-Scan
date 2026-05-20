import os
import base64
import requests
from dotenv import load_dotenv

# Loads environment variables from the .env file
load_dotenv()

# Retrieves an eBay OAuth access token required before making API requests
def get_ebay_access_token():

    # Reads the eBay API credentials stored
    client_id = os.getenv("EBAY_CLIENT_ID")
    client_secret = os.getenv("EBAY_CLIENT_SECRET")

    if not client_id or not client_secret:
        raise ValueError("Missing eBay API credentials")

    
    credentials = f"{client_id}:{client_secret}" # Combines the client ID and secret into one string
    encoded_credentials = base64.b64encode(credentials.encode()).decode()  # Encodes the credentials into Base64 format (mandatory for Oauth)


    url = "https://api.ebay.com/identity/v1/oauth2/token" # eBay endpoint used to request an access token

    headers = {
        "Content-Type": "application/x-www-form-urlencoded",
        "Authorization": f"Basic {encoded_credentials}" # Sends the encoded credentials to eBay
    }

    data = {
        "grant_type": "client_credentials",
        "scope": "https://api.ebay.com/oauth/api_scope"  # Requests a client credential access token for "scope" ebayAPI
    }

    
    response = requests.post(url, headers=headers, data=data, timeout=20)
    # Stops the request if token generation fails
    if response.status_code != 200:
        raise Exception(f"eBay token failed: {response.status_code} - {response.text}")

    return response.json()["access_token"]


def search_ebay_listings(make, model, year=None, limit=5):
    token = get_ebay_access_token() # Generates an eBay access token before making the request
    

    query = f"{make} {model} car"
    if year:
        query = f"{make} {model} {year} car"

    url = "https://api.ebay.com/buy/browse/v1/item_summary/search"

    headers = {
        "Authorization": f"Bearer {token}", # Uses the generated OAuth token to authenticate 
        "X-EBAY-C-MARKETPLACE-ID": os.getenv("EBAY_MARKETPLACE", "EBAY_GB") # selects UK marketplace
    }

     # Filters used to improve result quality/unrelated results
    params = {
    "q": query,
    "limit": 100,
    "category_ids": "9801",
    "filter": "buyingOptions:{FIXED_PRICE}"
    }

    response = requests.get(url, headers=headers, params=params, timeout=20)

    if response.status_code != 200:
        return {
            "error": "eBay search failed",
            "status_code": response.status_code,
            "details": response.text
        }

    data = response.json()
    results = []

    # Loops through returned eBay listings extracts only the required fields(to show users)
    for item in data.get("itemSummaries", []):
        price = item.get("price", {})
        value = price.get("value")

        if value is None: # skip if there is no rice
            continue

        
        if float(value) < 1000: # skip if price is less than 1k
            continue


        #add listings to results array
        results.append({
            "title": item.get("title"),
            "price": value,
            "currency": price.get("currency"),
            "url": item.get("itemWebUrl"),
            "condition": item.get("condition"),
            "location": item.get("itemLocation", {}).get("country")
        })

        if len(results) >= limit: #stop searching after limit is reached
            break

    return {
        "query": query,
        "total_found_by_ebay": data.get("total", 0),
        "returned": len(results),
        "items": results
    }
