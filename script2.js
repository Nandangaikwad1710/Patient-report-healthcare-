document.addEventListener('DOMContentLoaded', function() {
   
    // DOM Elements
    const patientForm = document.getElementById('patientForm');
    const getLocationBtn = document.getElementById('getLocationBtn');
    const locationStatus = document.getElementById('locationStatus');
    const patientLocation = document.getElementById('patientLocation');
    const reportContent = document.getElementById('reportContent');
    const reportActions = document.getElementById('reportActions');
    const printReportBtn = document.getElementById('printReport');
    const downloadReportBtn = document.getElementById('downloadReport');
    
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
    
    // Generate report from form data
    patientForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        // Get form data
        const formData = new FormData(patientForm);
        const patientData = {};
        
        for (const [key, value] of formData.entries()) {
            patientData[key] = value;
        }
        
        // Generate report HTML
        generateReport(patientData);
        
        // Show report section
        reportContent.classList.remove('hidden');
        reportActions.classList.remove('hidden');
        
        // Scroll to report section
        document.querySelector('.report-section').scrollIntoView({ behavior: 'smooth' });
    });
    
    // Generate report HTML
    function generateReport(patientData) {
        const currentDate = new Date().toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
        
        const currentTime = new Date().toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit'
        });
        
        const reportHTML = `
            <div class="report-header">
                <h3>Patient Medical Report</h3>
                <p class="report-date">Generated on ${currentDate} at ${currentTime}</p>
            </div>
            
            <div class="patient-info">
                <p><span class="info-label">Patient Name:</span> ${patientData.patientName}</p>
                <p><span class="info-label">Patient ID:</span> ${patientData.patientId}</p>
                <p><span class="info-label">Age:</span> ${patientData.patientAge}</p>
                <p><span class="info-label">Gender:</span> ${patientData.patientGender}</p>
                <p><span class="info-label">Contact:</span> ${patientData.patientContact}</p>
                ${patientData.patientEmail ? `<p><span class="info-label">Email:</span> ${patientData.patientEmail}</p>` : ''}
                ${patientData.patientAddress ? `<p><span class="info-label">Address:</span> ${patientData.patientAddress}</p>` : ''}
                ${patientData.patientLocation ? `<p><span class="info-label">Location:</span> ${patientData.patientLocation}</p>` : ''}
            </div>
            
            <div class="medical-info">
                <h4>Symptoms</h4>
                <p>${patientData.symptoms}</p>
                
                ${patientData.diagnosis ? `
                <h4>Diagnosis</h4>
                <p>${patientData.diagnosis}</p>
                ` : ''}
                
                ${patientData.medications ? `
                <h4>Medications</h4>
                <p>${patientData.medications}</p>
                ` : ''}
                
                ${patientData.notes ? `
                <h4>Additional Notes</h4>
                <p>${patientData.notes}</p>
                ` : ''}
            </div>
        `;
        
        reportContent.innerHTML = reportHTML;
    }
    
    // Print report
    printReportBtn.addEventListener('click', function() {
        window.print();
    });
    
    // Download report as PDF
    downloadReportBtn.addEventListener('click', function() {
        // Alert user that this feature would require a PDF library
        alert('To implement PDF download functionality, a library like jsPDF would be needed. This is a placeholder for that feature.');
        
        // In a real implementation, you would use a library like jsPDF:
        // Example code (not functional without the library):
        /*
        const doc = new jsPDF();
        const reportElement = document.getElementById('reportContent');
        doc.html(reportElement, {
            callback: function(doc) {
                doc.save('patient-report.pdf');
            },
            x: 15,
            y: 15,
            width: 170
        });
        */
    });
});