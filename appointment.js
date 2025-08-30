document.addEventListener('DOMContentLoaded', function() {
    // DOM Elements
    const appointmentForm = document.getElementById('appointmentForm');
    const getLocationBtn = document.getElementById('getLocationBtn');
    const locationStatus = document.getElementById('locationStatus');
    const patientLocation = document.getElementById('patientLocation');
    const appointmentDate = document.getElementById('appointmentDate');
    
    // Set minimum date to today
    const today = new Date().toISOString().split('T')[0];
    appointmentDate.setAttribute('min', today);
    
    // Get current location
    getLocationBtn.addEventListener('click', function() {
        locationStatus.textContent = 'Fetching location...';
        locationStatus.style.color = '#3498db';
        
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                // Success callback
                function(position) {
                    const latitude = position.coords.latitude;
                    const longitude = position.coords.longitude;
                    
                    // Get address from coordinates using reverse geocoding
                    fetchAddressFromCoordinates(latitude, longitude);
                },
                // Error callback
                function(error) {
                    let errorMessage;
                    switch(error.code) {
                        case error.PERMISSION_DENIED:
                            errorMessage = 'Location permission denied';
                            break;
                        case error.POSITION_UNAVAILABLE:
                            errorMessage = 'Location information unavailable';
                            break;
                        case error.TIMEOUT:
                            errorMessage = 'Location request timed out';
                            break;
                        default:
                            errorMessage = 'Unknown error occurred';
                    }
                    locationStatus.textContent = errorMessage;
                    locationStatus.style.color = '#e74c3c';
                },
                // Options
                {
                    enableHighAccuracy: true,
                    timeout: 10000,
                    maximumAge: 0
                }
            );
        } else {
            locationStatus.textContent = 'Geolocation is not supported by this browser';
            locationStatus.style.color = '#e74c3c';
        }
    });
    
    // Fetch address from coordinates using OpenStreetMap Nominatim API
    function fetchAddressFromCoordinates(latitude, longitude) {
        const url = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`;
        
        fetch(url)
            .then(response => response.json())
            .then(data => {
                if (data && data.display_name) {
                    patientLocation.value = data.display_name;
                    locationStatus.textContent = 'Location fetched successfully';
                    locationStatus.style.color = '#2ecc71';
                } else {
                    throw new Error('Unable to fetch address');
                }
            })
            .catch(error => {
                console.error('Error fetching address:', error);
                patientLocation.value = `Lat: ${latitude}, Lng: ${longitude}`;
                locationStatus.textContent = 'Could not fetch address, coordinates saved';
                locationStatus.style.color = '#f39c12';
            });
    }
    
    // Form submission with Web3Forms
    appointmentForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        // Show loading state
        const submitBtn = document.getElementById('bookAppointment');
        const originalBtnText = submitBtn.textContent;
        submitBtn.textContent = 'Submitting...';
        submitBtn.disabled = true;
        
        // Get form data
        const formData = new FormData(appointmentForm);
        
        // Convert FormData to JSON
        const formDataJson = {};
        formData.forEach((value, key) => {
            formDataJson[key] = value;
        });
        
        // Send data to Web3Forms API
        fetch('https://api.web3forms.com/submit', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            },
            body: JSON.stringify(formDataJson)
        })
        .then(async (response) => {
            let json = await response.json();
            if (response.status == 200) {
                // Show success message
                showNotification('success', 'Your appointment request has been submitted successfully! We will contact you shortly.');
                appointmentForm.reset();
            } else {
                // Show error message
                showNotification('error', json.message || 'Something went wrong. Please try again.');
            }
        })
        .catch(error => {
            showNotification('error', 'An error occurred. Please try again later.');
            console.error(error);
        })
        .finally(() => {
            // Reset button state
            submitBtn.textContent = originalBtnText;
            submitBtn.disabled = false;
        });
    });
    
    // Function to show notification
    function showNotification(type, message) {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.textContent = message;
        
        // Add to body
        document.body.appendChild(notification);
        
        // Show notification
        setTimeout(() => {
            notification.classList.add('show');
        }, 10);
        
        // Remove notification after 5 seconds
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => {
                document.body.removeChild(notification);
            }, 300);
        }, 5000);
    }
    
    // Validate appointment date to prevent past dates
    appointmentDate.addEventListener('change', function() {
        const selectedDate = new Date(this.value);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        if (selectedDate < today) {
            alert('Please select a current or future date for your appointment.');
            this.value = '';
        }
    });
});