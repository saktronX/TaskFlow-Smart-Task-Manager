/**
 * TaskFlow Analytics Module
 */
import Storage from './storage.js';

const Analytics = {
    init: () => {
        const tasks = Storage.getTasks();
        if (tasks.length === 0) return;

        Analytics.renderCategoryChart(tasks);
        Analytics.renderPriorityChart(tasks);
        Analytics.renderWeeklyProgress(tasks);
    },

    renderCategoryChart: (tasks) => {
        const ctx = document.getElementById('categoryChart');
        if (!ctx) return;

        const categories = {};
        tasks.forEach(t => {
            categories[t.category] = (categories[t.category] || 0) + 1;
        });

        new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: Object.keys(categories),
                datasets: [{
                    data: Object.values(categories),
                    backgroundColor: [
                        '#2563EB', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899', '#64748B'
                    ],
                    borderWidth: 0
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { position: 'bottom' }
                }
            }
        });
    },

    renderPriorityChart: (tasks) => {
        const ctx = document.getElementById('priorityChart');
        if (!ctx) return;

        const priorities = { Low: 0, Medium: 0, High: 0, Urgent: 0 };
        tasks.forEach(t => {
            priorities[t.priority]++;
        });

        new Chart(ctx, {
            type: 'bar',
            data: {
                labels: Object.keys(priorities),
                datasets: [{
                    label: 'Tasks by Priority',
                    data: Object.values(priorities),
                    backgroundColor: ['#10B981', '#F59E0B', '#F97316', '#EF4444'],
                    borderRadius: 4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: { beginAtZero: true, ticks: { stepSize: 1 } }
                }
            }
        });
    },

    renderWeeklyProgress: (tasks) => {
        const ctx = document.getElementById('progressChart');
        if (!ctx) return;

        // Last 7 days
        const labels = [];
        const completedData = [];
        const createdData = [];

        for (let i = 6; i >= 0; i--) {
            const date = new Date();
            date.setDate(date.getDate() - i);
            const dateStr = date.toISOString().split('T')[0];
            labels.push(date.toLocaleDateString(undefined, { weekday: 'short' }));

            const completed = tasks.filter(t => t.completedDate && t.completedDate.startsWith(dateStr)).length;
            const created = tasks.filter(t => t.createdDate && t.createdDate.startsWith(dateStr)).length;
            
            completedData.push(completed);
            createdData.push(created);
        }

        new Chart(ctx, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [
                    {
                        label: 'Completed',
                        data: completedData,
                        borderColor: '#10B981',
                        backgroundColor: 'rgba(16, 185, 129, 0.1)',
                        fill: true,
                        tension: 0.4
                    },
                    {
                        label: 'Created',
                        data: createdData,
                        borderColor: '#2563EB',
                        backgroundColor: 'rgba(37, 99, 235, 0.1)',
                        fill: true,
                        tension: 0.4
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { position: 'top' }
                },
                scales: {
                    y: { beginAtZero: true, ticks: { stepSize: 1 } }
                }
            }
        });
    }
};

export default Analytics;
