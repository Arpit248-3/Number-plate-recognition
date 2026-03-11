const stateCodes = {
  'AP': 'Andhra Pradesh', 'AR': 'Arunachal Pradesh', 'AS': 'Assam', 'BR': 'Bihar',
  'CH': 'Chandigarh', 'CG': 'Chhattisgarh', 'DL': 'Delhi', 'GA': 'Goa',
  'GJ': 'Gujarat', 'HR': 'Haryana', 'HP': 'Himachal Pradesh', 'JH': 'Jharkhand',
  'JK': 'Jammu and Kashmir', 'KA': 'Karnataka', 'KL': 'Kerala', 'LD': 'Lakshadweep',
  'MH': 'Maharashtra', 'ML': 'Meghalaya', 'MN': 'Manipur', 'MP': 'Madhya Pradesh',
  'MZ': 'Mizoram', 'NL': 'Nagaland', 'OD': 'Odisha', 'PB': 'Punjab', 'PY': 'Puducherry',
  'RJ': 'Rajasthan', 'SK': 'Sikkim', 'TN': 'Tamil Nadu', 'TS': 'Telangana', 'TR': 'Tripura',
  'UK': 'Uttarakhand', 'UP': 'Uttar Pradesh', 'WB': 'West Bengal', 'AN': 'Andaman and Nicobar Islands',
  'DN': 'Dadra and Nagar Haveli', 'DD': 'Daman and Diu'
};

function processUpload() {
    const upload = document.getElementById('upload').files[0];
    if (!upload) return alert("Please upload an image or video");
    const reader = new FileReader();
    reader.onload = function(e) {
        let imageData = e.target.result;
        runPlateRecognition(imageData);
    };
    reader.readAsDataURL(upload);
}

function runPlateRecognition(imageData) {
    fetch('https://detect.roboflow.com/license-plate-recognition/1?api_key=YOUR_API_KEY', {
        method: 'POST',
        headers: {'Content-Type': 'application/x-www-form-urlencoded'},
        body: `image=${encodeURIComponent(imageData)}`
    })
    .then(res => res.json())
    .then(data => {
        if (data && data.predictions && data.predictions.length > 0) {
            let plate = data.predictions[0];
            displayCroppedPlate(imageData, plate);
            interpretNumberPlate(plate.class);
        } else {
            document.getElementById('croppedPlate').style.display = 'none';
            document.getElementById('plateText').innerText = "No number plate detected!";
            document.getElementById('stateInfo').innerText = '';
            document.getElementById('countryInfo').innerText = '';
        }
    });
}

function displayCroppedPlate(dataURL, plate) {
    let img = new Image();
    img.onload = function() {
        let canvas = document.createElement('canvas');
        canvas.width = plate.width;
        canvas.height = plate.height;
        let ctx = canvas.getContext('2d');
        ctx.drawImage(img, plate.x, plate.y, plate.width, plate.height, 0, 0, plate.width, plate.height);
        let croppedURL = canvas.toDataURL();
        document.getElementById('croppedPlate').src = croppedURL;
        document.getElementById('croppedPlate').style.display = 'block';
    }
    img.src = dataURL;
}

function interpretNumberPlate(numberPlate) {
    document.getElementById('plateText').innerText = `Number Plate: ${numberPlate}`;
    numberPlate = numberPlate.replace(/[^A-Z0-9]/gi, '').toUpperCase();
    let isIndian = /^[A-Z]{2}[0-9]{2}[A-Z]{1,2}[0-9]{4,6}$/.test(numberPlate);
    let isBH = /^BH[0-9]{2}[A-Z]{2}[0-9]{4}$/.test(numberPlate);

    if (isBH) {
        document.getElementById('stateInfo').innerText = "BH Series: Bharat (All India)";
        document.getElementById('countryInfo').innerText = "Valid in all states of India";
        return;
    }
    if (!isIndian) {
        document.getElementById('stateInfo').innerText = "Non-Indian Number Plate";
        document.getElementById('countryInfo').innerText = "Vehicle belongs to a different country";
        return;
    }

    let stateCode = numberPlate.substring(0, 2);
    let state = stateCodes[stateCode];
    document.getElementById('stateInfo').innerText = state
        ? `State: ${state}`
        : 'Unknown or invalid state code';
    document.getElementById('countryInfo').innerText = "Vehicle registered in India";
}
