// Job Application Tracker - Complete JavaScript

// Global variables
let applications = [];
let editingId = null;
let statusChart = null;
let timelineChart = null;

// DOM Elements
const jobForm = document.getElementById('jobForm');
const applicationsList = document.getElementById('applicationsList');
const emptyState = document.getElementById('emptyState');
const searchInput = document.getElementById('searchInput');
const filterStatus = document.getElementById('filterStatus');
const sortBy = document.getElementById('sortBy');
const deleteModal = document.getElementById('deleteModal');
const clearModal = document.getElementById('clearModal');
const confirmDelete = document.getElementById('confirmDelete');
const cancelDelete = document.getElementById('cancelDelete');
const confirmClear = document.getElementById('confirmClear');
const cancelClear = document.getElementById('cancelClear');
const cancelBtn = document.getElementById('cancelBtn');
const submitBtnText = document.getElementById('submitBtnText');
const floatingAddBtn = document.getElementById('floatingAdd');
const darkModeToggle = document.getElementById('darkModeToggle');
const themeToggle = document.getElementById('themeToggle');

// Stats elements
const totalApps = document.getElementById('totalApps');
const appliedCount = document.getElementById('appliedCount');
const interviewCount = document.getElementById('interviewCount');
const offerCount = document.getElementById('offerCount');
const rejectedCount = document.getElementById('rejectedCount');

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
    loadApplications();
    renderApplications();
    updateStats();
    updateAnalytics();
    renderTimeline();
    setDefaultDate();
    loadThemePreference();
    setupEventListeners();
});

// Setup Event Listeners
function setupEventListeners() {
    // Smooth scroll for navigation
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const target = document.querySelector(link.getAttribute('href'));
            if (target) {
                target.scrollIntoView({ behavior: 'smooth' });
            }
        });
    });

    if (searchInput) {
        searchInput.addEventListener('input', renderApplications);
    }

    if (filterStatus) {
        filterStatus.addEventListener('change', renderApplications);
    }

    if (sortBy) {
        sortBy.addEventListener('change', renderApplications);
    }


    // Floating button
    floatingAddBtn.addEventListener('click', () => {
        document.getElementById('add-section').scrollIntoView({ behavior: 'smooth' });
    });

    // Theme toggle
    themeToggle.addEventListener('click', toggleTheme);
    darkModeToggle.addEventListener('change', toggleTheme);
}

// Theme Management
function toggleTheme() {
    document.body.classList.toggle('dark-mode');
    const isDark = document.body.classList.contains('dark-mode');
    themeToggle.textContent = isDark ? '☀️' : '🌙';
    darkModeToggle.checked = isDark;
    localStorage.setItem('darkMode', isDark);
    
    // Update charts colors for dark mode
    if (statusChart) updateAnalytics();
}

function loadThemePreference() {
    const isDark = localStorage.getItem('darkMode') === 'true';
    if (isDark) {
        document.body.classList.add('dark-mode');
        themeToggle.textContent = '☀️';
        darkModeToggle.checked = true;
    }
}

// Set default date to today
function setDefaultDate() {
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('dateApplied').value = today;
}

// Load applications from localStorage
function loadApplications() {
    const stored = localStorage.getItem('jobApplications');
    if (stored) {
        applications = JSON.parse(stored);
    }
}

// Save applications to localStorage
function saveApplications() {
    localStorage.setItem('jobApplications', JSON.stringify(applications));
}

// Form submission
jobForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const formData = {
        id: editingId || Date.now(),
        companyName: document.getElementById('companyName').value.trim(),
        position: document.getElementById('position').value.trim(),
        location: document.getElementById('location').value.trim(),
        salary: document.getElementById('salary').value.trim(),
        dateApplied: document.getElementById('dateApplied').value,
        status: document.getElementById('status').value,
        notes: document.getElementById('notes').value.trim(),
        jobUrl: document.getElementById('jobUrl').value.trim(),
        createdAt: editingId ? applications.find(app => app.id === editingId).createdAt : new Date().toISOString()
    };

    if (editingId) {
        const index = applications.findIndex(app => app.id === editingId);
        applications[index] = formData;
        editingId = null;
        submitBtnText.textContent = 'Add Application';
        cancelBtn.style.display = 'none';
    } else {
        applications.push(formData);
    }

    saveApplications();
    renderApplications();
    updateStats();
    updateAnalytics();
    renderTimeline();
    jobForm.reset();
    setDefaultDate();
    
    document.querySelector('.applications-container').scrollIntoView({ behavior: 'smooth' });
});

// Cancel edit
cancelBtn.addEventListener('click', () => {
    editingId = null;
    jobForm.reset();
    setDefaultDate();
    submitBtnText.textContent = 'Add Application';
    cancelBtn.style.display = 'none';
});

// Edit application
function editApplication(id) {
    const app = applications.find(a => a.id === id);
    if (!app) return;

    editingId = id;
    document.getElementById('companyName').value = app.companyName;
    document.getElementById('position').value = app.position;
    document.getElementById('location').value = app.location || '';
    document.getElementById('salary').value = app.salary || '';
    document.getElementById('dateApplied').value = app.dateApplied;
    document.getElementById('status').value = app.status;
    document.getElementById('notes').value = app.notes || '';
    document.getElementById('jobUrl').value = app.jobUrl || '';

    submitBtnText.textContent = 'Update Application';
    cancelBtn.style.display = 'inline-block';

    document.querySelector('.form-container').scrollIntoView({ behavior: 'smooth' });
}

// Delete application
let deleteId = null;

function deleteApplication(id) {
    deleteId = id;
    deleteModal.classList.add('show');
}

confirmDelete.addEventListener('click', () => {
    if (deleteId) {
        applications = applications.filter(app => app.id !== deleteId);
        saveApplications();
        renderApplications();
        updateStats();
        updateAnalytics();
        renderTimeline();
        deleteId = null;
        deleteModal.classList.remove('show');
    }
});

cancelDelete.addEventListener('click', () => {
    deleteId = null;
    deleteModal.classList.remove('show');
});

deleteModal.addEventListener('click', (e) => {
    if (e.target === deleteModal) {
        deleteId = null;
        deleteModal.classList.remove('show');
    }
});

// Clear all data
function clearAllData() {
    clearModal.classList.add('show');
}

confirmClear.addEventListener('click', () => {
    applications = [];
    saveApplications();
    renderApplications();
    updateStats();
    updateAnalytics();
    renderTimeline();
    clearModal.classList.remove('show');
    alert('All data has been cleared!');
});

cancelClear.addEventListener('click', () => {
    clearModal.classList.remove('show');
});

clearModal.addEventListener('click', (e) => {
    if (e.target === clearModal) {
        clearModal.classList.remove('show');
    }
});

// Open job URL
function openJobUrl(url) {
    if (url) {
        window.open(url, '_blank');
    }
}

// Render applications
function renderApplications() {
    let filteredApps = [...applications];

    const searchTerm = searchInput.value.toLowerCase();
    if (searchTerm) {
        filteredApps = filteredApps.filter(app => 
            app.companyName.toLowerCase().includes(searchTerm) ||
            app.position.toLowerCase().includes(searchTerm) ||
            (app.location && app.location.toLowerCase().includes(searchTerm))
        );
    }

    const statusFilter = filterStatus.value;
    if (statusFilter !== 'All') {
        filteredApps = filteredApps.filter(app => app.status === statusFilter);
    }

    const sortOption = sortBy.value;
    filteredApps.sort((a, b) => {
        switch (sortOption) {
            case 'dateDesc':
                return new Date(b.dateApplied) - new Date(a.dateApplied);
            case 'dateAsc':
                return new Date(a.dateApplied) - new Date(b.dateApplied);
            case 'company':
                return a.companyName.localeCompare(b.companyName);
            case 'status':
                return a.status.localeCompare(b.status);
            default:
                return 0;
        }
    });

    if (filteredApps.length === 0) {
        applicationsList.innerHTML = '';
        emptyState.style.display = 'block';
        
        if (applications.length > 0) {
            emptyState.innerHTML = `
                <div class="empty-icon">🔍</div>
                <h3>No Applications Found</h3>
                <p>Try adjusting your search or filters.</p>
            `;
        } else {
            emptyState.innerHTML = `
                <div class="empty-icon">📭</div>
                <h3>No Applications Yet</h3>
                <p>Start by adding your first job application above!</p>
            `;
        }
    } else {
        emptyState.style.display = 'none';
        applicationsList.innerHTML = filteredApps.map(app => createApplicationCard(app)).join('');
    }
}

// Create application card HTML
function createApplicationCard(app) {
    const formattedDate = formatDate(app.dateApplied);
    
    return `
        <div class="application-card">
            <div class="application-header">
                <div class="application-info">
                    <h3>${app.companyName}</h3>
                    <div class="position">${app.position}</div>
                </div>
                <span class="status-badge status-${app.status}">${app.status}</span>
            </div>
            
            <div class="application-details">
                <div class="detail-item">
                    <strong>📅 Applied:</strong> ${formattedDate}
                </div>
                ${app.location ? `
                    <div class="detail-item">
                        <strong>📍 Location:</strong> ${app.location}
                    </div>
                ` : ''}
                ${app.salary ? `
                    <div class="detail-item">
                        <strong>💰 Salary:</strong> ${app.salary}
                    </div>
                ` : ''}
            </div>
            
            ${app.notes ? `
                <div class="application-notes">
                    <p><strong>📝 Notes:</strong> ${app.notes}</p>
                </div>
            ` : ''}
            
            <div class="application-actions">
                <button class="action-btn btn-edit" onclick="editApplication(${app.id})">
                    ✏️ Edit
                </button>
                <button class="action-btn btn-delete" onclick="deleteApplication(${app.id})">
                    🗑️ Delete
                </button>
                ${app.jobUrl ? `
                    <button class="action-btn btn-link" onclick="openJobUrl('${app.jobUrl}')">
                        🔗 View Job
                    </button>
                ` : ''}
            </div>
        </div>
    `;
}

// Format date
function formatDate(dateString) {
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(dateString).toLocaleDateString('en-US', options);
}

// Update statistics
function updateStats() {
    const stats = {
        total: applications.length,
        applied: applications.filter(app => app.status === 'Applied').length,
        interview: applications.filter(app => app.status === 'Interview').length,
        offer: applications.filter(app => app.status === 'Offer').length,
        rejected: applications.filter(app => app.status === 'Rejected').length
    };

    totalApps.textContent = stats.total;
    appliedCount.textContent = stats.applied;
    interviewCount.textContent = stats.interview;
    offerCount.textContent = stats.offer;
    rejectedCount.textContent = stats.rejected;

    // Update settings statistics
    updateSettingsStats();
}

// Update settings statistics
function updateSettingsStats() {
    document.getElementById('statTotal').textContent = applications.length;
    
    const now = new Date();
    const thisMonth = applications.filter(app => {
        const appDate = new Date(app.dateApplied);
        return appDate.getMonth() === now.getMonth() && appDate.getFullYear() === now.getFullYear();
    }).length;
    document.getElementById('statThisMonth').textContent = thisMonth;
    
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const thisWeek = applications.filter(app => new Date(app.dateApplied) >= weekAgo).length;
    document.getElementById('statThisWeek').textContent = thisWeek;
    
    const months = [...new Set(applications.map(app => {
        const d = new Date(app.dateApplied);
        return `${d.getFullYear()}-${d.getMonth()}`;
    }))].length;
    const avgPerMonth = months > 0 ? (applications.length / months).toFixed(1) : 0;
    document.getElementById('statAvgMonth').textContent = avgPerMonth;
}

// Update Analytics Charts
function updateAnalytics() {
    updateStatusChart();
    updateTimelineChart();
    updateSuccessRate();
    updateTopCompanies();
}

// Status Distribution Chart
function updateStatusChart() {
    const ctx = document.getElementById('statusChart');
    if (!ctx) return;

    const stats = {
        Applied: applications.filter(app => app.status === 'Applied').length,
        Interview: applications.filter(app => app.status === 'Interview').length,
        Offer: applications.filter(app => app.status === 'Offer').length,
        Rejected: applications.filter(app => app.status === 'Rejected').length
    };

    if (statusChart) {
        statusChart.destroy();
    }

    const isDark = document.body.classList.contains('dark-mode');
    const textColor = isDark ? '#e0e0e0' : '#333';

    statusChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Applied', 'Interview', 'Offer', 'Rejected'],
            datasets: [{
                data: [stats.Applied, stats.Interview, stats.Offer, stats.Rejected],
                backgroundColor: ['#ffc107', '#17a2b8', '#28a745', '#dc3545'],
                borderWidth: 2,
                borderColor: isDark ? '#2a2a2a' : '#ffffff'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: { color: textColor }
                }
            }
        }
    });
}

// Timeline Chart
function updateTimelineChart() {
    const ctx = document.getElementById('timelineChart');
    if (!ctx) return;

    const monthlyData = {};
    applications.forEach(app => {
        const date = new Date(app.dateApplied);
        const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
        monthlyData[monthKey] = (monthlyData[monthKey] || 0) + 1;
    });

    const sortedMonths = Object.keys(monthlyData).sort();
    const last6Months = sortedMonths.slice(-6);
    const counts = last6Months.map(month => monthlyData[month]);

    if (timelineChart) {
        timelineChart.destroy();
    }

    const isDark = document.body.classList.contains('dark-mode');
    const textColor = isDark ? '#e0e0e0' : '#333';
    const gridColor = isDark ? '#404040' : '#e0e0e0';

    timelineChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: last6Months.map(m => {
                const [year, month] = m.split('-');
                return new Date(year, month - 1).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
            }),
            datasets: [{
                label: 'Applications',
                data: counts,
                borderColor: '#667eea',
                backgroundColor: 'rgba(102, 126, 234, 0.1)',
                tension: 0.4,
                fill: true
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    labels: { color: textColor }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: { 
                        color: textColor,
                        stepSize: 1
                    },
                    grid: { color: gridColor }
                },
                x: {
                    ticks: { color: textColor },
                    grid: { color: gridColor }
                }
            }
        }
    });
}

// Success Rate
function updateSuccessRate() {
    const interviews = applications.filter(app => app.status === 'Interview').length;
    const offers = applications.filter(app => app.status === 'Offer').length;
    const rate = interviews > 0 ? Math.round((offers / interviews) * 100) : 0;
    
    document.getElementById('successRateText').textContent = `${rate}%`;
}

// Top Companies
function updateTopCompanies() {
    const companyCounts = {};
    applications.forEach(app => {
        companyCounts[app.companyName] = (companyCounts[app.companyName] || 0) + 1;
    });

    const sorted = Object.entries(companyCounts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5);

    const listEl = document.getElementById('topCompaniesList');
    if (sorted.length === 0) {
        listEl.innerHTML = '<p class="no-data">No data available</p>';
    } else {
        listEl.innerHTML = sorted.map(([company, count]) => `
            <div class="top-list-item">
                <span>${company}</span>
                <span><strong>${count}</strong> application${count > 1 ? 's' : ''}</span>
            </div>
        `).join('');
    }
}

// Render Timeline View
function renderTimeline() {
    const timelineView = document.getElementById('timelineView');
    if (!timelineView) return;

    if (applications.length === 0) {
        timelineView.innerHTML = '<p class="no-data">No applications to display in timeline</p>';
        return;
    }

    const sorted = [...applications].sort((a, b) => new Date(b.dateApplied) - new Date(a.dateApplied));
    
    timelineView.innerHTML = sorted.map(app => `
        <div class="timeline-item">
            <div class="timeline-date">${formatDate(app.dateApplied)}</div>
            <div class="timeline-content">
                <h4>${app.companyName} - ${app.position}</h4>
                <p>Status: <span class="status-badge status-${app.status}">${app.status}</span></p>
                ${app.location ? `<p>📍 ${app.location}</p>` : ''}
            </div>
        </div>
    `).join('');
}

// Export Data
function exportData(format) {
    if (applications.length === 0) {
        alert('No data to export!');
        return;
    }

    const filename = `job-applications-${new Date().toISOString().split('T')[0]}`;
    
    if (format === 'json') {
        const dataStr = JSON.stringify(applications, null, 2);
        downloadFile(dataStr, `${filename}.json`, 'application/json');
    } else if (format === 'csv') {
        const csv = convertToCSV(applications);
        downloadFile(csv, `${filename}.csv`, 'text/csv');
    }
}

// Convert to CSV
function convertToCSV(data) {
    const headers = ['Company', 'Position', 'Location', 'Salary', 'Date Applied', 'Status', 'Notes', 'URL'];
    const rows = data.map(app => [
        app.companyName,
        app.position,
        app.location || '',
        app.salary || '',
        app.dateApplied,
        app.status,
        app.notes || '',
        app.jobUrl || ''
    ]);
    
    const csvContent = [
        headers.join(','),
        ...rows.map(row => row.map(field => `"${field}"`).join(','))
    ].join('\n');
    
    return csvContent;
}

// Download File
function downloadFile(content, filename, type) {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
}

// Import Data
function importData(event) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
        try {
            const imported = JSON.parse(e.target.result);
            if (Array.isArray(imported)) {
                applications = imported;
                saveApplications();
                renderApplications();
                updateStats();
                updateAnalytics();
                renderTimeline();
                alert('Data imported successfully!');
            } else {
                alert('Invalid data format!');
            }
        } catch (error) {
            alert('Error importing data. Please check the file format.');
        }
    };
    reader.readAsText(file);
    event.target.value = '';
}

// Print Report
function printReport() { 
    window.print();
}

// Event listeners for search and filters
searchInput.addEventListener('input', renderApplications);
filterStatus.addEventListener('change', renderApplications);
sortBy.addEventListener('change', renderApplications);

// Make functions globally available
window.editApplication = editApplication;
window.deleteApplication = deleteApplication;
window.openJobUrl = openJobUrl;
window.exportData = exportData;
window.importData = importData;
window.clearAllData = clearAllData;
window.printReport = printReport;

function downloadFile(content, filename, type) {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);

    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();

    URL.revokeObjectURL(url);
}
