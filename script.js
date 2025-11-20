// DOM元素获取 - 添加详细调试
console.log('开始加载DOM元素...');
const minutesElement = document.getElementById('minutes');
console.log('minutesElement:', minutesElement ? '已找到' : '未找到');
const secondsElement = document.getElementById('seconds');
console.log('secondsElement:', secondsElement ? '已找到' : '未找到');
const timeInput = document.getElementById('time-input');
console.log('timeInput:', timeInput ? '已找到' : '未找到');
const playPauseBtn = document.getElementById('play-pause-btn');
console.log('playPauseBtn:', playPauseBtn ? '已找到' : '未找到');
const resetBtn = document.getElementById('reset-btn');
console.log('resetBtn:', resetBtn ? '已找到' : '未找到');
const modeBtns = document.querySelectorAll('.mode-btn');
console.log('modeBtns:', modeBtns, '数量:', modeBtns.length);
const volumeSliders = document.querySelectorAll('.volume-slider');
console.log('volumeSliders:', volumeSliders, '数量:', volumeSliders.length);
const volumeValues = document.querySelectorAll('.volume-value');
console.log('volumeValues:', volumeValues, '数量:', volumeValues.length);
const soundPresets = document.getElementById('sound-presets');
console.log('soundPresets:', soundPresets ? '已找到' : '未找到');
const saveSettingsBtn = document.getElementById('save-settings');
console.log('saveSettingsBtn:', saveSettingsBtn ? '已找到' : '未找到');

// 计时器状态变量
let countdown;
let totalSeconds = 25 * 60; // 默认25分钟
let isRunning = false;
let originalSeconds = totalSeconds;
let audioContext;

// 环境音对象
const sounds = {
    rain: null,
    waves: null,
    forest: null,
    cafe: null,
    fireplace: null,
    wind: null
};

// 预设配置
const presets = {
    // 专注类预设
    "专注模式": {
        rain: 30,
        waves: 0,
        forest: 20,
        cafe: 0,
        fireplace: 0,
        wind: 0
    },
    "深度工作": {
        rain: 20,
        waves: 0,
        forest: 0,
        cafe: 40,
        fireplace: 0,
        wind: 10
    },
    
    // 放松类预设
    "雨天氛围": {
        rain: 80,
        waves: 0,
        forest: 20,
        cafe: 0,
        fireplace: 0,
        wind: 10
    },
    "海洋微风": {
        rain: 0,
        waves: 70,
        forest: 0,
        cafe: 0,
        fireplace: 0,
        wind: 30
    },
    "森林冥想": {
        rain: 10,
        waves: 0,
        forest: 80,
        cafe: 0,
        fireplace: 0,
        wind: 20
    },
    
    // 休息类预设
    "壁炉温暖": {
        rain: 0,
        waves: 0,
        forest: 0,
        cafe: 0,
        fireplace: 70,
        wind: 0
    },
    "咖啡馆": {
        rain: 0,
        waves: 0,
        forest: 0,
        cafe: 60,
        fireplace: 0,
        wind: 0
    },
    
    // 助眠类预设
    "雨夜": {
        rain: 60,
        waves: 0,
        forest: 10,
        cafe: 0,
        fireplace: 30,
        wind: 0
    },
    "平静夜晚": {
        rain: 0,
        waves: 30,
        forest: 0,
        cafe: 0,
        fireplace: 20,
        wind: 40
    }
};

// 初始化
function init() {
    console.log('开始初始化应用...');
    
    return new Promise((resolve, reject) => {
        try {
            // 检查关键DOM元素
            if (!playPauseBtn || !resetBtn || !minutesElement || !secondsElement) {
                console.error('缺少必要的DOM元素!');
                reject(new Error('缺少必要的DOM元素'));
                return;
            }
            
            updateDisplay(totalSeconds);
            console.log('计时器显示已更新');
            
            setupEventListeners();
            console.log('事件监听器已设置');
            
            loadSavedSettings();
            console.log('保存的设置已加载');
            
            // 添加用户交互监听器，解决浏览器自动播放限制
            setupUserInteractionListener();
            console.log('用户交互监听器已设置');
            
            resolve();
        } catch (error) {
            console.error('初始化过程中发生错误:', error);
            reject(error);
        }
    });
}

// 设置用户交互监听器 - 增强版本
function setupUserInteractionListener() {
    console.log('设置增强版用户交互监听器...');
    
    // 创建一个更强健的交互监听器
    async function handleUserInteraction() {
        console.log('\n=== 检测到用户交互 ===');
        console.log('时间戳:', new Date().toLocaleTimeString());
        
        try {
            // 初始化并恢复音频上下文
            console.log('尝试初始化并恢复音频上下文');
            const contextResult = await Promise.resolve(initAudioContext());
            console.log('音频上下文初始化结果:', contextResult);
            
            if (audioContext) {
                console.log('当前音频上下文状态:', audioContext.state);
                
                // 再次尝试恢复，确保进入运行状态
                if (audioContext.state !== 'running') {
                    console.log('尝试再次恢复音频上下文...');
                    await audioContext.resume();
                    console.log('恢复后音频上下文状态:', audioContext.state);
                }
                
                // 提供用户反馈
                console.log('\n=== 音频已激活 ===');
                console.log('现在您可以尝试调整音量滑块来播放环境音');
                
                // 可以尝试播放一个非常安静的提示音，确认音频系统正常工作
                if (audioContext.state === 'running') {
                    const testOscillator = audioContext.createOscillator();
                    const testGain = audioContext.createGain();
                    
                    testGain.gain.value = 0.01; // 非常安静
                    testOscillator.frequency.value = 1000;
                    
                    testOscillator.connect(testGain);
                    testGain.connect(audioContext.destination);
                    
                    testOscillator.start();
                    testOscillator.stop(audioContext.currentTime + 0.1);
                    console.log('已播放测试提示音，确认音频系统正常');
                }
            }
        } catch (error) {
            console.error('用户交互处理过程中出错:', error);
        } finally {
            // 移除监听器，避免重复触发
            console.log('移除用户交互监听器');
            document.removeEventListener('click', handleUserInteraction);
            document.removeEventListener('touchstart', handleUserInteraction);
            document.removeEventListener('keydown', handleUserInteraction);
        }
    }
    
    // 添加多种交互方式的监听器
    document.addEventListener('click', handleUserInteraction);
    document.addEventListener('touchstart', handleUserInteraction);
    document.addEventListener('keydown', handleUserInteraction);
    
    console.log('\n=== 请先交互 ===');
    console.log('在调整音量前，请先点击页面或按任意键以激活音频');
    console.log('这是由于浏览器的音频自动播放限制');
}

// 设置事件监听器
function setupEventListeners() {
    console.log('设置事件监听器');
    
    // 检查关键DOM元素是否存在
    const requiredElements = {
        playPauseBtn,
        resetBtn,
        minutesElement,
        secondsElement
    };
    
    for (const [name, element] of Object.entries(requiredElements)) {
        if (!element) {
            console.error(`${name} 元素未找到!`);
        } else {
            console.log(`${name} 元素已找到`);
        }
    }
    
    // 播放/暂停按钮
    if (playPauseBtn) {
        playPauseBtn.addEventListener('click', togglePlayPause);
        console.log('播放/暂停按钮事件已绑定');
    }
    
    // 重置按钮
    if (resetBtn) {
        resetBtn.addEventListener('click', resetTimer);
        console.log('重置按钮事件已绑定');
    }
    
    // 模式切换按钮
    if (modeBtns.length > 0) {
        modeBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                modeBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                const minutes = parseInt(btn.dataset.minutes);
                setTimer(minutes);
            });
        });
        console.log(`已绑定 ${modeBtns.length} 个模式按钮事件`);
    }
    
    // 自定义时间输入
    if (timeInput) {
        timeInput.addEventListener('change', () => {
            const minutes = parseInt(timeInput.value);
            if (!isNaN(minutes) && minutes >= 1 && minutes <= 99) {
                setTimer(minutes);
            } else {
                timeInput.value = Math.floor(totalSeconds / 60);
            }
        });
        console.log('自定义时间输入事件已绑定');
    }
    
    // 音量滑块
    if (volumeSliders.length > 0) {
        volumeSliders.forEach(slider => {
            slider.addEventListener('input', updateVolume);
        });
        console.log(`已绑定 ${volumeSliders.length} 个音量滑块事件`);
    }
    
    // 预设选择
    if (soundPresets) {
        soundPresets.addEventListener('change', applyPreset);
        console.log('预设选择事件已绑定');
    }
    
    // 保存设置
    if (saveSettingsBtn) {
        saveSettingsBtn.addEventListener('click', saveSettings);
        console.log('保存设置按钮事件已绑定');
    }
    
    // 键盘快捷键
    document.addEventListener('keydown', handleKeyPress);
    console.log('键盘快捷键事件已绑定');
}

// 更新计时器显示
function updateDisplay(seconds) {
    console.log('更新显示，秒数:', seconds);
    
    // 检查DOM元素是否存在
    if (!minutesElement || !secondsElement) {
        console.error('计时器元素未找到!');
        return;
    }
    
    const mins = Math.floor(seconds / 60).toString().padStart(2, '0');
    const secs = (seconds % 60).toString().padStart(2, '0');
    
    console.log('显示值 - 分钟:', mins, '秒:', secs);
    minutesElement.textContent = mins;
    secondsElement.textContent = secs;
}

// 设置计时器时间
function setTimer(minutes) {
    if (isRunning) {
        resetTimer();
    }
    totalSeconds = minutes * 60;
    originalSeconds = totalSeconds;
    timeInput.value = minutes;
    updateDisplay(totalSeconds);
}

// 切换播放/暂停
function togglePlayPause() {
    console.log('切换播放/暂停状态，当前状态:', isRunning ? '运行中' : '已暂停');
    
    if (isRunning) {
        pauseTimer();
    } else {
        startTimer();
    }
}

// 开始计时
function startTimer() {
    console.log('开始计时，剩余秒数:', totalSeconds);
    
    if (!isRunning) {
        isRunning = true;
        console.log('设置isRunning为true');
        updatePlayPauseIcon();
        
        // 清除任何可能存在的旧interval
        if (countdown) {
            clearInterval(countdown);
            console.log('清除旧的interval');
        }
        
        countdown = setInterval(() => {
            totalSeconds--;
            console.log('计时更新，剩余秒数:', totalSeconds);
            updateDisplay(totalSeconds);
            
            if (totalSeconds <= 0) {
                console.log('计时结束');
                clearInterval(countdown);
                playAlarm();
                resetTimerUI();
            }
        }, 1000);
        
        console.log('Interval已设置，ID:', countdown);
    } else {
        console.log('计时器已在运行中');
    }
}

// 暂停计时
function pauseTimer() {
    console.log('暂停计时');
    
    if (isRunning) {
        clearInterval(countdown);
        console.log('已清除interval');
        isRunning = false;
        console.log('设置isRunning为false');
        updatePlayPauseIcon();
    } else {
        console.log('计时器已经处于暂停状态');
    }
}

// 重置计时器
function resetTimer() {
    console.log('重置计时器');
    
    clearInterval(countdown);
    console.log('已清除interval');
    
    resetTimerUI();
    
    // 确保重置原始时间
    totalSeconds = originalSeconds;
    console.log('重置秒数为:', totalSeconds);
    
    updateDisplay(totalSeconds);
}

// 重置UI状态
function resetTimerUI() {
    isRunning = false;
    updatePlayPauseIcon();
}

// 更新播放/暂停图标
function updatePlayPauseIcon() {
    const svg = playPauseBtn.querySelector('svg');
    if (isRunning) {
        // 暂停图标
        svg.innerHTML = '<rect x="6" y="4" width="4" height="16" /><rect x="14" y="4" width="4" height="16" />';
    } else {
        // 播放图标
        svg.innerHTML = '<polygon points="5,3 19,12 5,21" />';
    }
}

// 播放结束提示音
function playAlarm() {
    if (!audioContext) {
        audioContext = new (window.AudioContext || window.webkitAudioContext)();
    }
    
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.type = 'sine';
    oscillator.frequency.value = 800;
    gainNode.gain.value = 0.1;
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    oscillator.start();
    
    // 渐弱效果
    gainNode.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + 1.5);
    
    setTimeout(() => {
        oscillator.stop();
    }, 1500);
}

// 初始化音频上下文
function initAudioContext() {
    try {
        console.log('尝试初始化音频上下文');
        
        if (!audioContext) {
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            
            // 检查浏览器支持
            if (!AudioContext) {
                console.error('浏览器不支持Web Audio API');
                return false;
            }
            
            audioContext = new AudioContext();
            console.log('音频上下文初始化成功:', audioContext.state);
        }
        
        // 如果上下文被暂停，恢复它
        if (audioContext.state === 'suspended') {
            console.log('音频上下文处于暂停状态，尝试恢复');
            
            // 使用Promise处理恢复操作
            return audioContext.resume().then(() => {
                console.log('音频上下文已恢复:', audioContext.state);
                return true;
            }).catch(err => {
                console.error('无法恢复音频上下文:', err);
                return false;
            });
        }
        
        console.log('音频上下文状态:', audioContext.state);
        return true;
    } catch (error) {
        console.error('初始化音频上下文失败:', error);
        console.error('错误堆栈:', error.stack);
        return false;
    }
}

// 创建噪声源（模拟环境音）
function createNoiseSource(type) {
    initAudioContext();
    
    const bufferSize = 2 * audioContext.sampleRate;
    const buffer = audioContext.createBuffer(1, bufferSize, audioContext.sampleRate);
    const output = buffer.getChannelData(0);
    
    for (let i = 0; i < bufferSize; i++) {
        if (type === 'pink') {
            // 简单的粉色噪声模拟
            output[i] = (Math.random() * 2 - 1) * 0.5;
        } else if (type === 'brown') {
            // 简单的棕色噪声模拟
            output[i] = (Math.random() * 2 - 1) * 0.3;
        } else {
            // 白噪声
            output[i] = Math.random() * 2 - 1;
        }
    }
    
    const source = audioContext.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    
    return source;
}

// 更新音量 - 简化版，确保正常调节音量
function updateVolume(event) {
    // 安全检查
    if (!event || !event.target) return;
    
    const slider = event.target;
    // 从ID中直接提取soundType
    const soundType = slider.id.split('-')[0]; // 从'rain-volume'提取'rain'
    const volume = parseInt(slider.value);
    
    // 更新显示的音量值
    const valueElement = slider.nextElementSibling;
    if (valueElement) {
        valueElement.textContent = `${volume}%`;
    }
    
    console.log(`音量调整: ${soundType} = ${volume}%`);
    
    // 核心逻辑：音量为0时停止，否则更新音量
    if (volume === 0) {
        // 音量为0时，直接停止音频
        if (sounds[soundType]) {
            stopSound(soundType);
        }
    } else {
        // 检查音频是否已经在播放
        if (sounds[soundType] && sounds[soundType].gainNode && audioContext) {
            // 直接更新现有音频的增益节点，这是关键修复！
            try {
                const volumeValue = volume / 100; // 转换为0-1范围
                sounds[soundType].gainNode.gain.value = volumeValue;
                console.log(`直接更新音量为: ${volumeValue}`);
                
                // 确保音频没有被静音
                if (sounds[soundType].audioElement) {
                    sounds[soundType].audioElement.muted = false;
                }
                
                // 如果音频被暂停，恢复播放
                if (sounds[soundType].audioElement && sounds[soundType].audioElement.paused) {
                    sounds[soundType].audioElement.play().catch(err => 
                        console.error('恢复播放失败:', err)
                    );
                }
            } catch (e) {
                console.error('更新音量失败，尝试重新创建:', e);
                // 如果更新失败，重新创建音频实例
                stopSound(soundType);
                playSound(soundType, volume);
            }
        } else {
            // 音频不存在，创建新实例
            playSound(soundType, volume);
        }
    }
}

// 播放环境音 - 简化可靠版本
function playSound(soundType, volume) {
    console.log(`播放音频: ${soundType}, 音量: ${volume}`);
    
    // 基本参数验证
    if (!soundType || typeof volume !== 'number' || volume < 0) return;
    
    // 音量为0时不播放
    if (volume === 0) {
        stopSound(soundType);
        return;
    }
    
    // 确保音频上下文已初始化
    if (!audioContext) {
        console.log('音频上下文未初始化，尝试初始化...');
        initAudioContext().then(() => {
            if (audioContext) {
                console.log('音频上下文初始化成功');
                // 重新调用播放函数
                playSound(soundType, volume);
            }
        });
        return;
    }
    
    // 如果音频上下文未运行，尝试恢复
    if (audioContext.state !== 'running') {
        console.log('恢复音频上下文...');
        audioContext.resume().then(() => {
            console.log('音频上下文已恢复');
            // 重新调用播放函数
            playSound(soundType, volume);
        }).catch(err => {
            console.error('恢复音频上下文失败:', err);
        });
        return;
    }
    
    // 停止现有实例（如果存在）
    if (sounds[soundType]) {
        stopSound(soundType);
    }
    
    // 创建新的音频元素
    try {
        const audioElement = new Audio(`audio/${soundType}.mp3`);
        audioElement.loop = true; // 设置循环播放
        audioElement.muted = false; // 确保未静音
        
        // 创建Web Audio API节点
        const source = audioContext.createMediaElementSource(audioElement);
        const gainNode = audioContext.createGain();
        gainNode.gain.value = volume / 100; // 设置初始音量
        
        // 连接节点
        source.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        // 保存到sounds对象
        sounds[soundType] = {
            audioElement: audioElement,
            source: source,
            gainNode: gainNode
        };
        
        // 播放音频
        audioElement.play().then(() => {
            console.log(`音频 ${soundType} 已开始播放`);
        }).catch(err => {
            console.error(`播放音频 ${soundType} 失败:`, err);
            // 播放失败时清理资源
            stopSound(soundType);
        });
    } catch (error) {
        console.error(`创建音频 ${soundType} 时出错:`, error);
        stopSound(soundType);
    }
}

// 停止环境音 - 简化可靠版本
function stopSound(soundType) {
    console.log(`停止音频: ${soundType}`);
    
    // 基本参数检查
    if (!soundType || !sounds[soundType]) return;
    
    const soundObj = sounds[soundType];
    
    try {
        // 首先设置增益为0，立即静音
        if (soundObj.gainNode) {
            soundObj.gainNode.gain.value = 0;
        }
        
        // 停止音频元素
        if (soundObj.audioElement) {
            soundObj.audioElement.muted = true; // 确保静音
            soundObj.audioElement.pause();     // 暂停播放
            soundObj.audioElement.currentTime = 0; // 重置时间
        }
        
        // 断开音频连接
        if (soundObj.source) {
            try { soundObj.source.disconnect(); } catch (e) {}
        }
        if (soundObj.gainNode) {
            try { soundObj.gainNode.disconnect(); } catch (e) {}
        }
    } catch (error) {
        console.error(`停止音频时出错:`, error);
    } finally {
        // 释放资源
        sounds[soundType] = null;
        console.log(`音频资源已释放: ${soundType}`);
    }
}

// 应用预设
function applyPreset() {
    const presetName = soundPresets.value;
    if (presetName === 'custom') return;
    
    const preset = presets[presetName];
    for (const [sound, volume] of Object.entries(preset)) {
        const slider = document.getElementById(`${sound}-volume`);
        const valueElement = slider.nextElementSibling;
        
        slider.value = volume;
        valueElement.textContent = `${volume}%`;
        
        if (volume > 0) {
            playSound(sound, volume);
        } else {
            stopSound(sound);
        }
    }
}

// 保存设置
function saveSettings() {
    const settings = {
        focusTime: parseInt(document.getElementById('focus-mode').dataset.minutes),
        shortBreakTime: parseInt(document.getElementById('short-break').dataset.minutes),
        longBreakTime: parseInt(document.getElementById('long-break').dataset.minutes),
        soundLevels: {}
    };
    
    volumeSliders.forEach(slider => {
        const soundType = slider.dataset.sound;
        settings.soundLevels[soundType] = parseInt(slider.value);
    });
    
    localStorage.setItem('focusTimerSettings', JSON.stringify(settings));
    
    // 显示保存成功提示
    const originalText = saveSettingsBtn.textContent;
    saveSettingsBtn.textContent = '保存成功';
    setTimeout(() => {
        saveSettingsBtn.textContent = originalText;
    }, 2000);
}

// 加载保存的设置
function loadSavedSettings() {
    const saved = localStorage.getItem('focusTimerSettings');
    if (saved) {
        try {
            const settings = JSON.parse(saved);
            
            // 设置时间
            document.getElementById('focus-mode').dataset.minutes = settings.focusTime || 25;
            document.getElementById('short-break').dataset.minutes = settings.shortBreakTime || 5;
            document.getElementById('long-break').dataset.minutes = settings.longBreakTime || 15;
            
            // 设置音量
            if (settings.soundLevels) {
                for (const [sound, volume] of Object.entries(settings.soundLevels)) {
                    const slider = document.getElementById(`${sound}-volume`);
                    if (slider) {
                        slider.value = volume;
                        const valueElement = slider.nextElementSibling;
                        valueElement.textContent = `${volume}%`;
                    }
                }
            }
        } catch (e) {
            console.error('加载设置失败:', e);
        }
    }
}

// 键盘快捷键
function handleKeyPress(event) {
    // 空格键：播放/暂停
    if (event.key === ' ' || event.key === 'Spacebar') {
        event.preventDefault();
        togglePlayPause();
    }
    
    // R键：重置
    if (event.key.toLowerCase() === 'r') {
        event.preventDefault();
        resetTimer();
    }
    
    // 数字键：快速设置时间（1-9分钟）
    const num = parseInt(event.key);
    if (!isNaN(num) && num >= 1 && num <= 9 && !event.ctrlKey && !event.altKey) {
        event.preventDefault();
        setTimer(num);
    }
}

// 添加全局错误处理
window.addEventListener('error', (event) => {
    console.error('JavaScript错误:', event.error);
    console.error('错误源:', event.filename, '行号:', event.lineno);
});

// 监控setInterval
const originalSetInterval = window.setInterval;
window.setInterval = function(callback, delay, ...args) {
    console.log(`设置setInterval，延迟: ${delay}ms`);
    return originalSetInterval(function() {
        try {
            callback(...args);
        } catch (error) {
            console.error('Interval回调错误:', error);
        }
    }, delay);
};

// 页面加载时初始化 - 已移至文件末尾统一管理

// 处理页面可见性变化
document.addEventListener('visibilitychange', () => {
    console.log('页面可见性变化:', document.visibilityState);
    
    if (document.hidden && isRunning) {
        // 页面不可见时保存当前状态
        console.log('页面隐藏，暂停计时');
        const remainingTime = totalSeconds;
        pauseTimer();
        
        // 页面重新可见时恢复计时
        document.addEventListener('visibilitychange', function resumeTimerOnVisible() {
            if (!document.hidden) {
                console.log('页面可见，恢复计时');
                totalSeconds = remainingTime;
                startTimer();
                document.removeEventListener('visibilitychange', resumeTimerOnVisible);
            }
        });
    }
});
// 注册 Service Worker
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/service-worker.js')
      .then(registration => {
        console.log('Service Worker 注册成功:', registration.scope);
      })
      .catch(error => {
        console.log('Service Worker 注册失败:', error);
      });
  });
}

// 处理 PWA 安装事件
let deferredPrompt;
const addBtn = document.createElement('button');

window.addEventListener('beforeinstallprompt', (e) => {
  // 阻止 Chrome 67 及更早版本自动显示安装提示
  e.preventDefault();
  // 存储事件以便稍后触发
  deferredPrompt = e;
  // 显示自定义安装按钮（如果需要）
  // addBtn.style.display = 'block';
});

addBtn.addEventListener('click', async () => {
  if (deferredPrompt) {
    // 显示安装提示
    deferredPrompt.prompt();
    // 等待用户响应
    const { outcome } = await deferredPrompt.userChoice;
    console.log(`用户选择: ${outcome}`);
    // 清除提示
    deferredPrompt = null;
    // 隐藏按钮
    addBtn.style.display = 'none';
  }
});

// 检测应用是否已安装
window.addEventListener('appinstalled', (evt) => {
  console.log('应用已安装');
});

// 处理URL参数（用于快捷方式）
function handleUrlParams() {
  const urlParams = new URLSearchParams(window.location.search);
  const mode = urlParams.get('mode');
  
  if (mode === 'focus') {
    // 自动设置为25分钟专注模式
    document.getElementById('focus-mode').click();
  } else if (mode === 'break') {
    // 自动设置为5分钟休息模式
    document.getElementById('short-break').click();
  }
}

// 在初始化完成后调用
if (typeof init === 'function') {
  document.addEventListener('DOMContentLoaded', () => {
    console.log('DOM内容已加载，开始初始化应用');
    init().then(() => {
      console.log('初始化完成');
      handleUrlParams();
    }).catch(error => {
      console.error('初始化失败:', error);
      handleUrlParams();
    });
  });
} else {
  // 如果没有init函数，则在DOM加载完成后调用
  document.addEventListener('DOMContentLoaded', handleUrlParams);
}