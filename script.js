let currentUser = null;
let userData = null;

document.addEventListener('DOMContentLoaded', function() {
    initApp();
});

function initApp() {
    loadUserData();
    initPageNavigation();
    initPlanCheckboxes();
    initSearch();
    initChat();
    initStudyChart();
    initFileActions();
    initQAPage();
    initSettings();
    initUserDropdown();
    initPlanCalendar();
    updateStats();
    updateLoginUI();
    updateVipStatus();
}

function loadUserData() {
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
        currentUser = JSON.parse(savedUser);
        userData = getUserData(currentUser.username);
    }

    if (!userData) {
        userData = getDefaultUserData('游客');
    }
}

function getDefaultUserData(username) {
    return {
        username: username,
        regTime: null,
        studyDays: 0,
        totalStudyTime: 0,
        lastStudyDate: null,
        isVip: false,
        vipExpireDate: null,
        courses: getDefaultCourses(),
        plans: getDefaultPlans(),
        mistakes: [],
        favorites: [],
        history: [],
        materials: getDefaultMaterials(),
        chatHistory: [{
            role: 'system',
            content: '你是一个AI学习助手，擅长解答数学、物理、计算机科学等学科问题。请用中文回答，保持友好和专业。'
        }, {
            role: 'assistant',
            content: '你好! 我是你的AI学习助手，有什么问题可以随时问我哦~'
        }],
        settings: {
            aiDetailLevel: '一般',
            showThinking: false,
            notifications: true,
            homeworkReminder: true,
            gradeUpdates: false
        }
    };
}

function showLoginModal() {
    document.getElementById('loginModal').style.display = 'flex';
    showLoginForm();
}

function closeLoginModal() {
    document.getElementById('loginModal').style.display = 'none';
}

function showLoginForm() {
    document.getElementById('loginModalTitle').textContent = '登录';
    document.querySelector('.login-modal-container').style.display = 'block';
    document.getElementById('registerModal').style.display = 'none';
    document.getElementById('loginUsername').value = '';
    document.getElementById('loginPassword').value = '';
}

function showRegister() {
    document.getElementById('loginModalTitle').textContent = '注册';
    document.querySelector('.login-modal-container').style.display = 'none';
    document.getElementById('registerModal').style.display = 'block';
    document.getElementById('regUsername').value = '';
    document.getElementById('regPassword').value = '';
    document.getElementById('regConfirmPassword').value = '';
}

function handleLogin() {
    const username = document.getElementById('loginUsername').value.trim();
    const password = document.getElementById('loginPassword').value;

    if (!username || !password) {
        alert('请输入用户名和密码');
        return;
    }

    const users = JSON.parse(localStorage.getItem('users') || '{}');

    if (!users[username] || users[username].password !== password) {
        alert('用户名或密码错误');
        return;
    }

    loginUser(username);
    closeLoginModal();
}

function handleRegister() {
    const username = document.getElementById('regUsername').value.trim();
    const password = document.getElementById('regPassword').value;
    const confirmPassword = document.getElementById('regConfirmPassword').value;

    if (!username || !password) {
        alert('请输入用户名和密码');
        return;
    }

    if (password !== confirmPassword) {
        alert('两次输入的密码不一致');
        return;
    }

    if (password.length < 6) {
        alert('密码长度至少为6位');
        return;
    }

    const users = JSON.parse(localStorage.getItem('users') || '{}');

    if (users[username]) {
        alert('用户名已存在');
        return;
    }

    users[username] = {
        password: password,
        regTime: new Date().toLocaleString('zh-CN')
    };
    localStorage.setItem('users', JSON.stringify(users));

    const defaultData = getDefaultUserData(username);
    defaultData.regTime = users[username].regTime;
    localStorage.setItem(`userData_${username}`, JSON.stringify(defaultData));

    loginUser(username);
    closeLoginModal();
    alert('注册成功！');
}

function loginUser(username) {
    currentUser = { username: username };
    localStorage.setItem('currentUser', JSON.stringify(currentUser));

    const savedData = localStorage.getItem(`userData_${username}`);
    if (savedData) {
        userData = JSON.parse(savedData);
    } else {
        userData = getDefaultUserData(username);
        userData.regTime = new Date().toLocaleString('zh-CN');
    }

    updateLoginUI();
    updateUserDisplay();
}

function demoLogin() {
    const demoUsername = '游客_' + Date.now();
    userData = getDefaultUserData(demoUsername);
    currentUser = { username: demoUsername };
    localStorage.setItem('currentUser', JSON.stringify(currentUser));
    localStorage.setItem(`userData_${demoUsername}`, JSON.stringify(userData));

    closeLoginModal();
    updateLoginUI();
    updateUserDisplay();
}

function logout() {
    const demoPrefix = '游客_';
    if (currentUser && currentUser.username.startsWith(demoPrefix)) {
        localStorage.removeItem('currentUser');
        localStorage.removeItem(`userData_${currentUser.username}`);
    }

    currentUser = null;
    userData = getDefaultUserData('游客');
    updateLoginUI();
    updateUserDisplay();
}

function getUserData(username) {
    const data = localStorage.getItem(`userData_${username}`);
    if (data) {
        return JSON.parse(data);
    }
    return null;
}

function saveUserData() {
    if (currentUser) {
        updateStudyStats();
        localStorage.setItem(`userData_${currentUser.username}`, JSON.stringify(userData));
    }
}

function updateStudyStats() {
    const today = new Date().toLocaleDateString('zh-CN');
    if (userData.lastStudyDate !== today) {
        userData.studyDays++;
        userData.lastStudyDate = today;
    }
}

function updateLoginUI() {
    const loginBtn = document.getElementById('loginBtn');
    const userLoggedIn = document.getElementById('userLoggedIn');

    if (currentUser) {
        loginBtn.style.display = 'none';
        userLoggedIn.style.display = 'flex';
    } else {
        loginBtn.style.display = 'flex';
        userLoggedIn.style.display = 'none';
    }
}

function updateUserDisplay() {
    if (userData) {
        document.getElementById('displayUsername').textContent = userData.username + '!';
    }
}

function getDefaultCourses() {
    return [
        {
            id: 1,
            name: '高等数学',
            icon: 'calculator',
            progress: 0,
            totalHours: 45,
            lastStudy: null
        },
        {
            id: 2,
            name: '大学物理',
            icon: 'atom',
            progress: 0,
            totalHours: 38,
            lastStudy: null
        },
        {
            id: 3,
            name: '数据结构',
            icon: 'braille',
            progress: 0,
            totalHours: 32,
            lastStudy: null
        },
        {
            id: 4,
            name: '线性代数',
            icon: 'box',
            progress: 0,
            totalHours: 28,
            lastStudy: null
        }
    ];
}

function getDefaultPlans() {
    return [
        {
            id: 1,
            subject: '高等数学',
            content: '章节练习',
            time: '09:00 - 10:30',
            completed: false,
            date: new Date().toLocaleDateString('zh-CN')
        },
        {
            id: 2,
            subject: '大学物理',
            content: '复习课件',
            time: '11:00 - 12:00',
            completed: false,
            date: new Date().toLocaleDateString('zh-CN')
        },
        {
            id: 3,
            subject: '数据结构',
            content: '算法题练习',
            time: '14:00 - 16:00',
            completed: false,
            date: new Date().toLocaleDateString('zh-CN')
        },
        {
            id: 4,
            subject: '线性代数',
            content: '课堂复习',
            time: '19:00 - 20:30',
            completed: false,
            date: new Date().toLocaleDateString('zh-CN')
        }
    ];
}

function getDefaultMaterials() {
    return [
        {
            id: 1,
            name: '高等数学上册重点笔记',
            type: 'pdf',
            size: '2.4MB',
            date: '2024-01-15',
            path: null
        },
        {
            id: 2,
            name: '大学物理公式推导',
            type: 'doc',
            size: '1.8MB',
            date: '2024-01-14',
            path: null
        },
        {
            id: 3,
            name: '线性代数课件',
            type: 'ppt',
            size: '5.2MB',
            date: '2024-01-13',
            path: null
        },
        {
            id: 4,
            name: '数据结构知识点总结',
            type: 'pdf',
            size: '3.6MB',
            date: '2024-01-12',
            path: null
        }
    ];
}

function initPageNavigation() {
    const navItems = document.querySelectorAll('.nav-item');
    const pages = document.querySelectorAll('.page-container');
    console.log('Found', navItems.length, 'nav items and', pages.length, 'pages');

    navItems.forEach(item => {
        item.addEventListener('click', function(e) {
            e.preventDefault();
            const targetPage = this.getAttribute('data-page');
            console.log('Clicked nav item, target page:', targetPage);

            navItems.forEach(i => i.classList.remove('active'));
            this.classList.add('active');

            pages.forEach(page => {
                page.classList.remove('active');
                if (page.getAttribute('data-page') === targetPage) {
                    page.classList.add('active');
                    console.log('Activated page:', targetPage);
                }
            });
        });
    });
}

function initPlanCheckboxes() {
    const checkboxes = document.querySelectorAll('.plan-item input[type="checkbox"]');

    checkboxes.forEach((checkbox, index) => {
        checkbox.checked = userData.plans[index]?.completed || false;

        checkbox.addEventListener('change', function() {
            if (userData.plans[index]) {
                userData.plans[index].completed = this.checked;
                const parent = this.parentElement;
                if (this.checked) {
                    parent.classList.add('completed');
                } else {
                    parent.classList.remove('completed');
                }
                saveUserData();
            }
        });

        if (checkbox.checked) {
            checkbox.parentElement.classList.add('completed');
        }
    });

    const taskCheckboxes = document.querySelectorAll('.plan-task input[type="checkbox"]');
    taskCheckboxes.forEach((checkbox, index) => {
        const tasks = document.querySelectorAll('.plan-task');
        if (tasks[index]) {
            checkbox.checked = tasks[index].classList.contains('completed');
        }

        checkbox.addEventListener('change', function() {
            const parent = this.parentElement;
            if (this.checked) {
                parent.classList.add('completed');
            } else {
                parent.classList.remove('completed');
            }
        });

        if (tasks[index] && tasks[index].classList.contains('completed')) {
            checkbox.checked = true;
        }
    });
}

function initSearch() {
    const searchInput = document.querySelector('.search-bar input');

    searchInput.addEventListener('focus', function() {
        this.parentElement.style.boxShadow = '0 0 0 3px rgba(102, 126, 234, 0.2)';
    });

    searchInput.addEventListener('blur', function() {
        this.parentElement.style.boxShadow = 'none';
    });

    searchInput.addEventListener('keyup', function(e) {
        if (e.key === 'Enter') {
            alert('搜索功能开发中: ' + this.value);
        }
    });
}

function initChat() {
    const chatInput = document.querySelector('.chat-input input');
    const sendBtn = document.querySelector('.send-btn');
    const chatMessages = document.querySelector('.chat-messages');
    const tags = document.querySelectorAll('.tag');

    if (!chatMessages) return;

    if (userData.chatHistory && userData.chatHistory.length > 2) {
        chatMessages.innerHTML = '';
        userData.chatHistory.forEach(msg => {
            if (msg.role === 'user') {
                const userMsg = document.createElement('div');
                userMsg.className = 'bot-message';
                userMsg.innerHTML = `
                    <div class="bot-avatar" style="background: linear-gradient(135deg, #10b981 0%, #059669 100%);">
                        <i class="fas fa-user"></i>
                    </div>
                    <p>${msg.content}</p>
                `;
                chatMessages.appendChild(userMsg);
            } else if (msg.role === 'assistant' && msg.content !== '你好! 我是你的AI学习助手，有什么问题可以随时问我哦~') {
                const botMsg = document.createElement('div');
                botMsg.className = 'bot-message';
                botMsg.innerHTML = `
                    <div class="bot-avatar">
                        <i class="fas fa-robot"></i>
                    </div>
                    <p>${formatResponse(msg.content)}</p>
                `;
                chatMessages.appendChild(botMsg);
            }
        });
    }

    const sendBtnIcon = sendBtn.querySelector('i');

    tags.forEach(tag => {
        tag.addEventListener('click', function() {
            chatInput.value = this.textContent;
        });
    });

    async function sendMessage() {
        const message = chatInput.value.trim();
        if (!message) return;

        const userMessage = document.createElement('div');
        userMessage.className = 'bot-message';
        userMessage.innerHTML = `
            <div class="bot-avatar" style="background: linear-gradient(135deg, #10b981 0%, #059669 100%);">
                <i class="fas fa-user"></i>
            </div>
            <p>${message}</p>
        `;
        chatMessages.appendChild(userMessage);
        chatInput.value = '';

        userData.chatHistory.push({ role: 'user', content: message });

        const loadingMessage = document.createElement('div');
        loadingMessage.className = 'bot-message';
        loadingMessage.innerHTML = `
            <div class="bot-avatar">
                <i class="fas fa-robot"></i>
            </div>
            <p><span class="typing-indicator"><span></span><span></span><span></span></span></p>
        `;
        chatMessages.appendChild(loadingMessage);
        chatMessages.scrollTop = chatMessages.scrollHeight;

        sendBtn.disabled = true;
        sendBtnIcon.style.opacity = '0.5';

        try {
            const response = await fetch('https://api.deepseek.com/v1/chat/completions', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': 'Bearer sk-e1073d6adc6c45e3bf3541eccb3b0c1a'
                },
                body: JSON.stringify({
                    model: 'deepseek-chat',
                    messages: userData.chatHistory,
                    temperature: 0.7,
                    max_tokens: 1024
                })
            });

            const data = await response.json();

            if (data.choices && data.choices.length > 0) {
                const botResponse = data.choices[0].message.content;
                userData.chatHistory.push({ role: 'assistant', content: botResponse });

                chatMessages.removeChild(loadingMessage);

                const botMessage = document.createElement('div');
                botMessage.className = 'bot-message';
                botMessage.innerHTML = `
                    <div class="bot-avatar">
                        <i class="fas fa-robot"></i>
                    </div>
                    <p>${formatResponse(botResponse)}</p>
                `;
                chatMessages.appendChild(botMessage);
                saveUserData();
            } else {
                chatMessages.removeChild(loadingMessage);
                const errorMessage = document.createElement('div');
                errorMessage.className = 'bot-message';
                errorMessage.innerHTML = `
                    <div class="bot-avatar">
                        <i class="fas fa-robot"></i>
                    </div>
                    <p>抱歉，我暂时无法回答您的问题。请稍后再试。</p>
                `;
                chatMessages.appendChild(errorMessage);
            }
        } catch (error) {
            console.error('API请求失败:', error);
            chatMessages.removeChild(loadingMessage);
            const errorMessage = document.createElement('div');
            errorMessage.className = 'bot-message';
            errorMessage.innerHTML = `
                <div class="bot-avatar">
                    <i class="fas fa-robot"></i>
                </div>
                <p>网络连接失败，请检查网络后重试。</p>
            `;
            chatMessages.appendChild(errorMessage);
        } finally {
            sendBtn.disabled = false;
            sendBtnIcon.style.opacity = '1';
            chatMessages.scrollTop = chatMessages.scrollHeight;
        }
    }

    sendBtn.addEventListener('click', sendMessage);

    chatInput.addEventListener('keyup', function(e) {
        if (e.key === 'Enter') {
            sendMessage();
        }
    });
}

function initStudyChart() {
    const ctx = document.getElementById('studyChart');
    if (!ctx) return;

    const chartCtx = ctx.getContext('2d');

    const gradient = chartCtx.createLinearGradient(0, 0, 0, 100);
    gradient.addColorStop(0, 'rgba(102, 126, 234, 0.3)');
    gradient.addColorStop(1, 'rgba(102, 126, 234, 0)');

    const studyData = userData.history || [];
    const weekData = getWeekStudyData(studyData);

    new Chart(chartCtx, {
        type: 'line',
        data: {
            labels: ['周一', '周二', '周三', '周四', '周五', '周六', '周日'],
            datasets: [{
                label: '学习时长(h)',
                data: weekData,
                borderColor: '#667eea',
                backgroundColor: gradient,
                borderWidth: 3,
                fill: true,
                tension: 0.4,
                pointRadius: 6,
                pointBackgroundColor: '#667eea',
                pointBorderColor: '#fff',
                pointBorderWidth: 2,
                pointHoverRadius: 8
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    backgroundColor: '#333',
                    titleFont: { size: 12 },
                    bodyFont: { size: 14 },
                    padding: 12,
                    cornerRadius: 8,
                    displayColors: false,
                    callbacks: {
                        label: function(context) {
                            return '学习时长: ' + context.parsed.y + 'h';
                        }
                    }
                }
            },
            scales: {
                x: {
                    display: false
                },
                y: {
                    display: false,
                    min: 0,
                    max: 4
                }
            },
            interaction: {
                intersect: false,
                mode: 'index'
            }
        }
    });
}

function getWeekStudyData(history) {
    const weekData = [0, 0, 0, 0, 0, 0, 0];
    history.forEach(item => {
        const dayIndex = new Date(item.date).getDay();
        const index = dayIndex === 0 ? 6 : dayIndex - 1;
        if (index >= 0 && index < 7) {
            weekData[index] += item.duration || 0;
        }
    });
    return weekData.length > 0 ? weekData : [2.5, 3.2, 2.8, 3.5, 2.0, 3.0, 3.2];
}

function initFileActions() {
    const actionBtns = document.querySelectorAll('.action-btn');

    actionBtns.forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.stopPropagation();
            const icon = this.querySelector('i');

            if (icon.classList.contains('fa-eye')) {
                alert('预览功能开发中');
            } else if (icon.classList.contains('fa-download')) {
                alert('下载功能开发中');
            } else if (icon.classList.contains('fa-ellipsis-h')) {
                alert('更多选项开发中');
            } else if (icon.classList.contains('fa-star')) {
                alert('收藏成功！');
            } else if (icon.classList.contains('fa-redo')) {
                alert('重新练习功能开发中');
            }
        });
    });
}

function initQAPage() {
    const qaInput = document.getElementById('qaInput');
    const qaSendBtn = document.getElementById('qaSendBtn');
    const qaMessages = document.getElementById('qaMessages');
    const imageUploadBtn = document.getElementById('imageUploadBtn');
    const imageFile = document.getElementById('imageFile');
    const imagePreviewContainer = document.getElementById('imagePreviewContainer');
    const previewImage = document.getElementById('previewImage');
    const removeImageBtn = document.getElementById('removeImageBtn');

    if (!qaInput || !qaSendBtn || !qaMessages) return;

    let selectedImage = null;

    qaMessages.innerHTML = `
        <div class="bot-message">
            <div class="bot-avatar">
                <i class="fas fa-robot"></i>
            </div>
            <p>你好! 我是你的AI学习助手，支持文字和图片问答~</p>
        </div>
    `;

    imageUploadBtn.addEventListener('click', function() {
        imageFile.click();
    });

    imageFile.addEventListener('change', function(e) {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = function(event) {
                selectedImage = {
                    data: event.target.result,
                    name: file.name
                };
                previewImage.src = event.target.result;
                imagePreviewContainer.style.display = 'block';
            };
            reader.readAsDataURL(file);
        }
    });

    removeImageBtn.addEventListener('click', function() {
        selectedImage = null;
        imagePreviewContainer.style.display = 'none';
        imageFile.value = '';
    });

    async function sendMessage() {
        const message = qaInput.value.trim();
        
        if (!message && !selectedImage) {
            alert('请输入问题或上传图片');
            return;
        }

        let userContent = '';
        if (selectedImage) {
            userContent += `[图片: ${selectedImage.name}]`;
        }
        if (message) {
            userContent += (userContent ? '\n' : '') + message;
        }

        const userMessage = document.createElement('div');
        userMessage.className = 'bot-message';
        let messageHTML = `
            <div class="bot-avatar" style="background: linear-gradient(135deg, #10b981 0%, #059669 100%);">
                <i class="fas fa-user"></i>
            </div>
            <div>
        `;
        if (selectedImage) {
            messageHTML += `<img src="${selectedImage.data}" class="chat-image-preview">`;
        }
        if (message) {
            messageHTML += `<p>${message}</p>`;
        }
        messageHTML += '</div>';
        userMessage.innerHTML = messageHTML;
        qaMessages.appendChild(userMessage);
        qaInput.value = '';

        selectedImage = null;
        imagePreviewContainer.style.display = 'none';
        imageFile.value = '';

        const historyCopy = [...userData.chatHistory];
        historyCopy.push({ role: 'user', content: userContent });

        const loadingMessage = document.createElement('div');
        loadingMessage.className = 'bot-message';
        loadingMessage.innerHTML = `
            <div class="bot-avatar">
                <i class="fas fa-robot"></i>
            </div>
            <p><span class="typing-indicator"><span></span><span></span><span></span></span></p>
        `;
        qaMessages.appendChild(loadingMessage);
        qaMessages.scrollTop = qaMessages.scrollHeight;

        qaSendBtn.disabled = true;

        try {
            const response = await fetch('https://api.deepseek.com/v1/chat/completions', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': 'Bearer sk-e1073d6adc6c45e3bf3541eccb3b0c1a'
                },
                body: JSON.stringify({
                    model: 'deepseek-chat',
                    messages: historyCopy,
                    temperature: 0.7,
                    max_tokens: 1024
                })
            });

            const data = await response.json();

            if (data.choices && data.choices.length > 0) {
                const botResponse = data.choices[0].message.content;
                userData.chatHistory.push({ role: 'user', content: userContent });
                userData.chatHistory.push({ role: 'assistant', content: botResponse });

                qaMessages.removeChild(loadingMessage);

                const botMessage = document.createElement('div');
                botMessage.className = 'bot-message';
                botMessage.innerHTML = `
                    <div class="bot-avatar">
                        <i class="fas fa-robot"></i>
                    </div>
                    <p>${formatResponse(botResponse)}</p>
                `;
                qaMessages.appendChild(botMessage);
                saveUserData();
            } else {
                qaMessages.removeChild(loadingMessage);
                const errorMessage = document.createElement('div');
                errorMessage.className = 'bot-message';
                errorMessage.innerHTML = `
                    <div class="bot-avatar">
                        <i class="fas fa-robot"></i>
                    </div>
                    <p>抱歉，我暂时无法回答您的问题。请稍后再试。</p>
                `;
                qaMessages.appendChild(errorMessage);
            }
        } catch (error) {
            console.error('API请求失败:', error);
            qaMessages.removeChild(loadingMessage);
            const errorMessage = document.createElement('div');
            errorMessage.className = 'bot-message';
            errorMessage.innerHTML = `
                <div class="bot-avatar">
                    <i class="fas fa-robot"></i>
                </div>
                <p>网络连接失败，请检查网络后重试。</p>
            `;
            qaMessages.appendChild(errorMessage);
        } finally {
            qaSendBtn.disabled = false;
            qaMessages.scrollTop = qaMessages.scrollHeight;
        }
    }

    function formatResponse(text) {
        text = text.replace(/```(\w+)?\n([\s\S]*?)```/g, '<pre><code>$2</code></pre>');
        text = text.replace(/`([^`]+)`/g, '<code>$1</code>');
        text = text.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
        text = text.replace(/\n/g, '<br>');
        return text;
    }

    qaSendBtn.addEventListener('click', sendMessage);
    qaInput.addEventListener('keyup', function(e) {
        if (e.key === 'Enter') {
            sendMessage();
        }
    });

    const tags = document.querySelectorAll('.qa-tags .tag');
    tags.forEach(tag => {
        tag.addEventListener('click', function() {
            qaInput.value = this.textContent;
        });
    });
}

function initSettings() {
    if (!userData.settings) return;

    const checkboxes = document.querySelectorAll('.settings-item.toggle input[type="checkbox"]');

    checkboxes.forEach(checkbox => {
        const label = checkbox.parentElement.querySelector('label');
        if (!label) return;

        if (label.textContent.includes('学习提醒')) {
            checkbox.checked = userData.settings.notifications;
        } else if (label.textContent.includes('作业截止')) {
            checkbox.checked = userData.settings.homeworkReminder;
        } else if (label.textContent.includes('成绩更新')) {
            checkbox.checked = userData.settings.gradeUpdates;
        } else if (label.textContent.includes('思考过程')) {
            checkbox.checked = userData.settings.showThinking;
        }

        checkbox.addEventListener('change', function() {
            if (label.textContent.includes('学习提醒')) {
                userData.settings.notifications = this.checked;
            } else if (label.textContent.includes('作业截止')) {
                userData.settings.homeworkReminder = this.checked;
            } else if (label.textContent.includes('成绩更新')) {
                userData.settings.gradeUpdates = this.checked;
            } else if (label.textContent.includes('思考过程')) {
                userData.settings.showThinking = this.checked;
            }
            saveUserData();
        });
    });
}

function initUserDropdown() {
    const userInfo = document.getElementById('userInfo');
    const userDropdown = document.getElementById('userDropdown');

    if (!userInfo || !userDropdown) return;

    userInfo.addEventListener('click', function(e) {
        if (e.target.closest('.login-btn-header')) return;
        e.stopPropagation();
        userDropdown.classList.toggle('show');
    });

    document.addEventListener('click', function() {
        userDropdown.classList.remove('show');
    });
}

function initPlanCalendar() {
    renderCalendar();
    renderPlanList();
}

let currentCalendarDate = new Date();
let selectedDate = null;

function renderCalendar() {
    const year = currentCalendarDate.getFullYear();
    const month = currentCalendarDate.getMonth();
    const today = new Date();

    document.getElementById('currentMonth').textContent = `${year}年${month + 1}月`;

    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startDayOfWeek = firstDay.getDay() === 0 ? 6 : firstDay.getDay() - 1;
    const daysInMonth = lastDay.getDate();

    const calendarGrid = document.getElementById('calendarGrid');
    calendarGrid.innerHTML = `
        <div class="calendar-day header">周一</div>
        <div class="calendar-day header">周二</div>
        <div class="calendar-day header">周三</div>
        <div class="calendar-day header">周四</div>
        <div class="calendar-day header">周五</div>
        <div class="calendar-day header">周六</div>
        <div class="calendar-day header">周日</div>
    `;

    for (let i = 0; i < startDayOfWeek; i++) {
        const emptyDay = document.createElement('div');
        emptyDay.className = 'calendar-day';
        calendarGrid.appendChild(emptyDay);
    }

    const planDates = getPlanDates();

    for (let day = 1; day <= daysInMonth; day++) {
        const dayElement = document.createElement('div');
        dayElement.className = 'calendar-day';
        dayElement.textContent = day;

        const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;

        if (year === today.getFullYear() && month === today.getMonth() && day === today.getDate()) {
            dayElement.classList.add('today');
        }

        if (planDates.includes(dateStr)) {
            dayElement.classList.add('has-task');
        }

        dayElement.addEventListener('click', function() {
            selectDate(dateStr);
        });

        calendarGrid.appendChild(dayElement);
    }
}

function getPlanDates() {
    if (!userData || !userData.plans) return [];
    const dates = [];
    userData.plans.forEach(plan => {
        if (plan.date && !dates.includes(plan.date)) {
            dates.push(plan.date);
        }
    });
    return dates;
}

function selectDate(dateStr) {
    selectedDate = dateStr;

    const days = document.querySelectorAll('.calendar-day:not(.header)');
    days.forEach(day => day.classList.remove('selected'));

    const dayElements = document.querySelectorAll('.calendar-day');
    dayElements.forEach(day => {
        const dateStrMatch = day.textContent === String(parseInt(dateStr.split('-')[2]));
        if (dateStrMatch && day.classList.contains('today')) {
            day.classList.add('selected');
        }
    });

    renderPlanList();
}

function prevMonth() {
    currentCalendarDate.setMonth(currentCalendarDate.getMonth() - 1);
    renderCalendar();
}

function nextMonth() {
    currentCalendarDate.setMonth(currentCalendarDate.getMonth() + 1);
    renderCalendar();
}

function renderPlanList() {
    const planListTitle = document.getElementById('planListTitle');
    const planTasksList = document.getElementById('planTasksList');

    if (!userData || !userData.plans) {
        planTasksList.innerHTML = '<p class="no-plans">暂无学习计划</p>';
        return;
    }

    let plansToShow = userData.plans;

    if (selectedDate) {
        plansToShow = plansToShow.filter(p => p.date === selectedDate);
        const date = new Date(selectedDate);
        const weekday = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'][date.getDay()];
        planListTitle.textContent = `${selectedDate} ${weekday}`;
    } else {
        const today = new Date().toLocaleDateString('zh-CN');
        plansToShow = plansToShow.filter(p => p.date === today);
        planListTitle.textContent = '今日计划';
    }

    if (plansToShow.length === 0) {
        planTasksList.innerHTML = '<p class="no-plans">暂无学习计划，点击右上角新建</p>';
        return;
    }

    planTasksList.innerHTML = '';
    plansToShow.forEach((plan, index) => {
        const taskElement = document.createElement('div');
        taskElement.className = `plan-task ${plan.completed ? 'completed' : ''}`;
        taskElement.innerHTML = `
            <input type="checkbox" ${plan.completed ? 'checked' : ''} onchange="togglePlanComplete(${index})">
            <div class="task-info">
                <span class="task-subject">${plan.subject}</span>
                <span class="task-content">${plan.content}</span>
                <span class="task-time">${plan.time}</span>
            </div>
            <button class="edit-plan-btn" onclick="editPlan(${index})"><i class="fas fa-edit"></i></button>
        `;
        planTasksList.appendChild(taskElement);
    });
}

function togglePlanComplete(index) {
    const today = new Date().toLocaleDateString('zh-CN');
    const plansToCheck = selectedDate ? userData.plans.filter(p => p.date === selectedDate) : userData.plans.filter(p => p.date === today);
    const plan = plansToCheck[index];
    if (plan) {
        plan.completed = !plan.completed;
        saveUserData();
        renderPlanList();
        renderCalendar();
    }
}

let editingPlanIndex = null;

function showAddPlanModal() {
    editingPlanIndex = null;
    document.getElementById('planModalTitle').textContent = '新建计划';
    document.getElementById('planDate').value = selectedDate || new Date().toISOString().split('T')[0];
    document.getElementById('planSubject').value = '高等数学';
    document.getElementById('planContent').value = '';
    document.getElementById('planStartTime').value = '';
    document.getElementById('planEndTime').value = '';
    document.getElementById('deletePlanBtn').style.display = 'none';
    document.getElementById('planModal').style.display = 'flex';
}

function editPlan(index) {
    const today = new Date().toLocaleDateString('zh-CN');
    const plansToCheck = selectedDate ? userData.plans.filter(p => p.date === selectedDate) : userData.plans.filter(p => p.date === today);
    const plan = plansToCheck[index];

    if (plan) {
        editingPlanIndex = userData.plans.findIndex(p => p.id === plan.id);
        document.getElementById('planModalTitle').textContent = '编辑计划';
        document.getElementById('planDate').value = plan.date;
        document.getElementById('planSubject').value = plan.subject;
        document.getElementById('planContent').value = plan.content;
        const times = plan.time.split(' - ');
        document.getElementById('planStartTime').value = times[0] || '';
        document.getElementById('planEndTime').value = times[1] || '';
        document.getElementById('deletePlanBtn').style.display = 'block';
        document.getElementById('planModal').style.display = 'flex';
    }
}

function closePlanModal() {
    document.getElementById('planModal').style.display = 'none';
    editingPlanIndex = null;
}

function savePlan() {
    const date = document.getElementById('planDate').value;
    const subject = document.getElementById('planSubject').value;
    const content = document.getElementById('planContent').value.trim();
    const startTime = document.getElementById('planStartTime').value;
    const endTime = document.getElementById('planEndTime').value;

    if (!date || !content) {
        alert('请填写完整信息');
        return;
    }

    const time = startTime && endTime ? `${startTime} - ${endTime}` : startTime || '全天';

    if (editingPlanIndex !== null) {
        userData.plans[editingPlanIndex].date = date;
        userData.plans[editingPlanIndex].subject = subject;
        userData.plans[editingPlanIndex].content = content;
        userData.plans[editingPlanIndex].time = time;
    } else {
        const newPlan = {
            id: Date.now(),
            date: date,
            subject: subject,
            content: content,
            time: time,
            completed: false
        };
        userData.plans.push(newPlan);
    }

    saveUserData();
    closePlanModal();
    renderCalendar();
    renderPlanList();
}

function deletePlan() {
    if (editingPlanIndex !== null) {
        const confirmed = confirm('确认删除此计划？');
        if (confirmed) {
            userData.plans.splice(editingPlanIndex, 1);
            saveUserData();
            closePlanModal();
            renderCalendar();
            renderPlanList();
        }
    }
}

function updateStats() {
    if (!userData) return;

    const statsCards = document.querySelectorAll('.stats-section .stat-card');
    if (statsCards.length >= 3) {
        statsCards[0].querySelector('.stat-value').textContent = (userData.totalStudyTime || 0) + 'h';
        const completionRate = userData.plans ?
            Math.round((userData.plans.filter(p => p.completed).length / userData.plans.length) * 100) : 0;
        statsCards[1].querySelector('.stat-value').textContent = completionRate + '%';
        statsCards[2].querySelector('.stat-value').textContent = (userData.studyDays || 0) + '天';
    }
}

function showUserProfile() {
    if (!userData) return;

    document.getElementById('profileUsername').value = userData.username;
    document.getElementById('profileRegTime').value = userData.regTime || '未登录';
    document.getElementById('profileStudyDays').value = (userData.studyDays || 0) + ' 天';
    document.getElementById('profileStudyTime').value = (userData.totalStudyTime || 0) + ' 小时';

    document.getElementById('profileModal').style.display = 'flex';
}

function closeProfileModal() {
    document.getElementById('profileModal').style.display = 'none';
}

function showVipModal() {
    document.getElementById('vipModal').style.display = 'flex';
}

function closeVipModal() {
    document.getElementById('vipModal').style.display = 'none';
}

function handleVipPayment() {
    if (!currentUser) {
        closeVipModal();
        showLoginModal();
        alert('请先登录后再开通会员');
        return;
    }

    if (userData.isVip) {
        alert('您已经是会员了!');
        return;
    }

    const confirmed = confirm('确认支付 ¥0.99 开通会员？');
    if (confirmed) {
        userData.isVip = true;
        userData.vipExpireDate = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toLocaleDateString('zh-CN');
        saveUserData();
        closeVipModal();
        alert('恭喜！会员开通成功！');

        const vipMenuItem = document.querySelector('a[onclick="showVipModal()"]');
        if (vipMenuItem) {
            vipMenuItem.innerHTML = '<i class="fas fa-crown" style="color: #ffd700;"></i> 会员已开通';
        }
    }
}

function updateVipStatus() {
    const vipStatusItem = document.getElementById('vipStatusItem');
    const vipMenuItem = document.querySelector('a[onclick="showVipModal()"]');

    if (userData.isVip) {
        if (vipStatusItem) {
            vipStatusItem.style.display = 'flex';
            document.getElementById('profileVipStatus').value = `会员至 ${userData.vipExpireDate}`;
        }
        if (vipMenuItem) {
            vipMenuItem.innerHTML = '<i class="fas fa-crown" style="color: #ffd700;"></i> 会员已开通';
        }
    }
}

function changeAvatar() {
    const seeds = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10'];
    const randomSeed = seeds[Math.floor(Math.random() * seeds.length)];
    const newAvatar = `https://api.dicebear.com/7.x/avataaars/svg?seed=${randomSeed}`;
    document.getElementById('profileAvatar').src = newAvatar;
}

function formatResponse(text) {
    text = text.replace(/```(\w+)?\n([\s\S]*?)```/g, '<pre><code>$2</code></pre>');
    text = text.replace(/`([^`]+)`/g, '<code>$1</code>');
    text = text.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    text = text.replace(/\n/g, '<br>');
    return text;
}

function animateProgressBars() {
    const progressBars = document.querySelectorAll('.progress-fill');

    progressBars.forEach(bar => {
        const width = bar.style.width;
        bar.style.width = '0%';

        setTimeout(() => {
            bar.style.width = width;
        }, 300);
    });
}

window.addEventListener('load', animateProgressBars);

window.addEventListener('beforeunload', function() {
    if (currentUser) {
        saveUserData();
    }
});