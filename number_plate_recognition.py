import requests
import re
import base64

state_codes = {
    'AP': 'Andhra Pradesh', 'AR': 'Arunachal Pradesh', 'AS': 'Assam', 'BR': 'Bihar',
    'CH': 'Chandigarh', 'CG': 'Chhattisgarh', 'DL': 'Delhi', 'GA': 'Goa',
    'GJ': 'Gujarat', 'HR': 'Haryana', 'HP': 'Himachal Pradesh', 'JH': 'Jharkhand',
    'JK': 'Jammu and Kashmir', 'KA': 'Karnataka', 'KL': 'Kerala', 'LD': 'Lakshadweep',
    'MH': 'Maharashtra', 'ML': 'Meghalaya', 'MN': 'Manipur', 'MP': 'Madhya Pradesh',
    'MZ': 'Mizoram', 'NL': 'Nagaland', 'OD': 'Odisha', 'PB': 'Punjab', 'PY': 'Puducherry',
    'RJ': 'Rajasthan', 'SK': 'Sikkim', 'TN': 'Tamil Nadu', 'TS': 'Telangana', 'TR': 'Tripura',
    'UK': 'Uttarakhand', 'UP': 'Uttar Pradesh', 'WB': 'West Bengal', 'AN': 'Andaman and Nicobar Islands',
    'DN': 'Dadra and Nagar Haveli', 'DD': 'Daman and Diu'
}

def interpret_number_plate(plate_text):
    plate_text = re.sub(r'[^A-Z0-9]', '', plate_text.upper())
    is_indian = re.match(r'^[A-Z]{2}[0-9]{2}[A-Z]{1,2}[0-9]{4,6}$', plate_text)
    is_bh = re.match(r'^BH[0-9]{2}[A-Z]{2}[0-9]{4}$', plate_text)

    if is_bh:
        return plate_text, "BH Series (Bharat Vehicles)", "Valid across all India"
    elif not is_indian:
        return plate_text, "Foreign Vehicle", "Belongs to a different country"
    else:
        state_code = plate_text[:2]
        state = state_codes.get(state_code, "Unknown or Invalid State")
        return plate_text, f"State: {state}", "Indian Vehicle"

def recognize_number_plate(image_path, api_key):
    url = "https://detect.roboflow.com/license-plate-recognition/1"
    headers = {'Content-Type': 'application/x-www-form-urlencoded'}
    with open(image_path, 'rb') as f:
        image_data = f.read()

    encoded_image = base64.b64encode(image_data).decode('utf-8')
    payload = f'image=data:image/jpeg;base64,{encoded_image}&api_key={api_key}'

    response = requests.post(url, headers=headers, data=payload)
    if response.status_code == 200:
        data = response.json()
        if data.get('predictions'):
            plate = data['predictions'][0]
            plate_text = plate.get('class', '')
            return interpret_number_plate(plate_text)
        else:
            return None, "No plate detected", ""
    else:
        return None, "API error: " + str(response.status_code), ""

if __name__ == "__main__":
    import sys
    if len(sys.argv) != 3:
        print("Usage: python number_plate_recognition.py <image_path> <ROBoflow_API_KEY>")
        sys.exit(1)

    image_path = sys.argv[1]
    api_key = sys.argv[2]

    plate, info1, info2 = recognize_number_plate(image_path, api_key)
    print(f"Number Plate: {plate}")
    print(f"{info1}")
    print(f"{info2}")
