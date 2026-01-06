document.addEventListener('DOMContentLoaded', () => {
    console.log('Dashboard initialized');

    // --- UX: Toast System ---
    const toastContainer = document.createElement('div');
    toastContainer.id = 'toast-container';
    document.body.appendChild(toastContainer);

    window.showToast = (message) => {
        const toast = document.createElement('div');
        toast.className = 'toast';
        toast.innerHTML = `<i class="ri-information-fill" style="color: #4fc3f7"></i> <span>${message}</span>`;
        toastContainer.appendChild(toast);

        // Remove after 3 seconds
        setTimeout(() => {
            toast.style.opacity = '0';
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    };

    // --- BUTTONS ---
    const downloadBtn = document.getElementById('downloadBtn');
    if (downloadBtn) {
        downloadBtn.addEventListener('click', () => {
            window.print();
        });
    }

    const refreshBtn = document.getElementById('refreshBtn');
    if (refreshBtn) {
        refreshBtn.addEventListener('click', () => {
            updateDashboard();
            showToast('Dashboard data refreshed');
        });
    }

    // --- CHARTS ---
    const ctxTrend = document.getElementById('trendChart').getContext('2d');
    const ctxCompliance = document.getElementById('complianceChart').getContext('2d');

    // 1. Compliance Gauge
    const complianceChart = new Chart(ctxCompliance, {
        type: 'doughnut',
        data: {
            labels: ['Compliance', 'Gap'],
            datasets: [{
                data: [85, 15],
                backgroundColor: ['#10b981', '#e2e8f0'],
                borderWidth: 0,
                circumference: 180,
                rotation: 270,
                cutout: '80%'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false }, tooltip: { enabled: false } },
            animation: { animateScale: true, animateRotate: true }
        }
    });

    // 2. Trend Chart
    const gradientCompliance = ctxTrend.createLinearGradient(0, 0, 0, 400);
    gradientCompliance.addColorStop(0, 'rgba(16, 185, 129, 0.2)');
    gradientCompliance.addColorStop(1, 'rgba(16, 185, 129, 0.0)');

    let trendLabels = ['17 Jan', '17 Feb', '17 Mar', '17 Apr', '17 May', '17 Jun'];

    const trendChart = new Chart(ctxTrend, {
        type: 'line',
        data: {
            labels: trendLabels,
            datasets: [
                {
                    label: 'pH',
                    data: [7.2, 7.3, 7.1, 7.4, 7.2, 7.3],
                    borderColor: '#3b82f6',
                    backgroundColor: '#3b82f6',
                    borderWidth: 2,
                    tension: 0.4,
                    yAxisID: 'y'
                },
                {
                    label: 'TDS',
                    data: [200, 210, 205, 230, 215, 220],
                    borderColor: '#f59e0b',
                    backgroundColor: '#f59e0b',
                    borderWidth: 2,
                    tension: 0.4,
                    yAxisID: 'y1'
                },
                {
                    label: 'Compliance %',
                    data: [80, 82, 85, 83, 86, 85],
                    borderColor: '#10b981',
                    backgroundColor: gradientCompliance,
                    borderWidth: 2,
                    fill: true,
                    tension: 0.4,
                    yAxisID: 'y1'
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: { mode: 'index', intersect: false },
            plugins: { legend: { position: 'bottom', labels: { usePointStyle: true, boxWidth: 8 } } },
            scales: {
                y: {
                    type: 'linear', display: true, position: 'left',
                    title: { display: true, text: 'pH Level' },
                    min: 0, max: 14, grid: { display: false }
                },
                y1: {
                    type: 'linear', display: true, position: 'right',
                    title: { display: true, text: 'TDS (ppm) / %' },
                    grid: { color: '#f0f0f0' }
                }
            }
        }
    });

    // --- INTERACTIVITY: Chart Switch ---
    const trendTimeSelect = document.getElementById('trendTimeSelect');
    if (trendTimeSelect) {
        trendTimeSelect.addEventListener('change', (e) => {
            const val = e.target.value;
            if (val === '30') {
                // Mock 30-day view
                trendChart.data.labels = ['Week 1', 'Week 2', 'Week 3', 'Week 4'];
                trendChart.data.datasets[0].data = [7.0, 7.1, 7.5, 7.2]; // pH
                trendChart.data.datasets[1].data = [200, 195, 210, 205]; // TDS
                trendChart.data.datasets[2].data = [88, 89, 85, 87]; // Compliance
                showToast('Switched to 30-day view');
            } else {
                // Return to 7-day/Live view
                trendChart.data.labels = ['17 Jan', '17 Feb', '17 Mar', '17 Apr', '17 May', '17 Jun'];
                trendChart.data.datasets[0].data = [7.2, 7.3, 7.1, 7.4, 7.2, 7.3];
                trendChart.data.datasets[1].data = [200, 210, 205, 230, 215, 220];
                trendChart.data.datasets[2].data = [80, 82, 85, 83, 86, 85];
                showToast('Switched to 7-day view');
            }
            trendChart.update();
        });
    }

    // --- LIVE SIMULATION ---
    function getRandom(min, max) { return Math.random() * (max - min) + min; }
    function getRandomInt(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }

    function updateBadge(elementId, status, text) {
        const badge = document.getElementById(elementId);
        // Map status to new modern classes
        let btnClass = 'success';
        let icon = '✔';
        if (status === 'warning') { btnClass = 'warning'; icon = '⚠'; }
        if (status === 'danger') { btnClass = 'danger'; icon = '▼'; }

        badge.className = `stat-badge ${btnClass}`;
        badge.innerHTML = `${icon} ${text}`;
    }

    // Helper to generate next label
    let timeIndex = 0;
    function getNextLabel() {
        const now = new Date();
        now.setSeconds(now.getSeconds() + (timeIndex * 5));
        timeIndex++;
        return now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    }

    function updateDashboard() {
        // Values
        const newPh = getRandom(6.8, 7.8).toFixed(1);
        const newTds = getRandomInt(190, 240);
        const newTemp = getRandomInt(24, 28);
        const newSuhuNTU = getRandom(4.0, 5.0).toFixed(1);

        document.getElementById('phValue').innerText = newPh;
        document.getElementById('tdsValue').innerText = newTds;
        document.getElementById('tempValue').innerText = newTemp;
        document.getElementById('suhuValue').innerText = newSuhuNTU;

        // Badge Logic
        updateBadge('phBadge', (newPh < 7.0 || newPh > 7.5) ? 'warning' : 'success', (newPh < 7.0 || newPh > 7.5) ? 'Warning' : 'Normal');
        updateBadge('tdsBadge', (newTds > 220) ? 'warning' : 'success', (newTds > 220) ? 'Warning' : 'Normal');

        // Chart Update (Only if in 7-day mode for demo continuity)
        if (trendTimeSelect && trendTimeSelect.value === '7') {
            if (trendChart.data.labels.length > 8) {
                trendChart.data.labels.shift();
                trendChart.data.datasets.forEach(d => d.data.shift());
            }
            trendChart.data.labels.push(getNextLabel());
            trendChart.data.datasets[0].data.push(newPh);
            trendChart.data.datasets[1].data.push(newTds);
            trendChart.data.datasets[2].data.push(getRandomInt(80, 95));
            trendChart.update();
        }

        // Updating timestamp text
        const lastUpdated = document.getElementById('lastUpdated');
        if (lastUpdated) lastUpdated.innerText = 'Updated just now';
    }

    // Auto-update every 3s
    setInterval(updateDashboard, 3000);
});
