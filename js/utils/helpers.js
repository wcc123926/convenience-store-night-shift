// 工具函数
const Helpers = {
    /**
     * 格式化时间
     * @param {number} seconds - 秒数
     * @returns {string} 格式化后的时间字符串 (MM:SS)
     */
    formatTime(seconds) {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    },

    /**
     * 格式化货币
     * @param {number} amount - 金额
     * @returns {string} 格式化后的货币字符串
     */
    formatCurrency(amount) {
        return `¥${amount.toFixed(0)}`;
    },

    /**
     * 生成随机整数
     * @param {number} min - 最小值
     * @param {number} max - 最大值
     * @returns {number} 随机整数
     */
    randomInt(min, max) {
        return Math.floor(Math.random() * (max - min + 1)) + min;
    },

    /**
     * 从数组中随机选择一个元素
     * @param {Array} array - 数组
     * @returns {*} 随机选择的元素
     */
    randomChoice(array) {
        if (array.length === 0) return null;
        return array[Math.floor(Math.random() * array.length)];
    },

    /**
     * 从对象中随机选择一个键值对
     * @param {Object} obj - 对象
     * @returns {Object} 包含 key 和 value 的对象
     */
    randomObjectChoice(obj) {
        const keys = Object.keys(obj);
        if (keys.length === 0) return null;
        const key = this.randomChoice(keys);
        return { key, value: obj[key] };
    },

    /**
     * 防抖函数
     * @param {Function} func - 要执行的函数
     * @param {number} wait - 等待时间（毫秒）
     * @returns {Function} 防抖后的函数
     */
    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    },

    /**
     * 节流函数
     * @param {Function} func - 要执行的函数
     * @param {number} limit - 时间限制（毫秒）
     * @returns {Function} 节流后的函数
     */
    throttle(func, limit) {
        let inThrottle;
        return function(...args) {
            if (!inThrottle) {
                func.apply(this, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    },

    /**
     * 创建DOM元素
     * @param {string} tag - 标签名
     * @param {Object} attrs - 属性对象
     * @param {string} text - 文本内容
     * @returns {HTMLElement} 创建的DOM元素
     */
    createElement(tag, attrs = {}, text = '') {
        const element = document.createElement(tag);
        for (const [key, value] of Object.entries(attrs)) {
            if (key === 'className') {
                element.className = value;
            } else if (key === 'innerHTML') {
                element.innerHTML = value;
            } else if (key.startsWith('data-')) {
                element.setAttribute(key, value);
            } else if (key === 'style' && typeof value === 'object') {
                Object.assign(element.style, value);
            } else {
                element[key] = value;
            }
        }
        if (text) {
            element.textContent = text;
        }
        return element;
    },

    /**
     * 显示通知
     * @param {string} message - 通知消息
     * @param {string} type - 通知类型 (success, error, info)
     */
    showNotification(message, type = 'info') {
        // 检查是否已存在通知容器
        let notificationContainer = document.getElementById('notification-container');
        if (!notificationContainer) {
            notificationContainer = this.createElement('div', {
                id: 'notification-container',
                style: {
                    position: 'fixed',
                    top: '20px',
                    left: '50%',
                    transform: 'translateX(-50%)',
                    zIndex: '9999',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '10px',
                    pointerEvents: 'none'
                }
            });
            document.body.appendChild(notificationContainer);
        }

        // 创建通知元素
        const notification = this.createElement('div', {
            className: `notification ${type}`,
            innerHTML: message
        });

        notificationContainer.appendChild(notification);

        // 显示动画
        requestAnimationFrame(() => {
            notification.classList.add('show');
        });

        // 3秒后移除
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }, 3000);
    },

    /**
     * 播放成功反馈动画
     * @param {HTMLElement} element - 目标元素
     */
    playSuccessFeedback(element) {
        element.classList.add('success-feedback');
        setTimeout(() => {
            element.classList.remove('success-feedback');
        }, 300);
    },

    /**
     * 播放错误反馈动画
     * @param {HTMLElement} element - 目标元素
     */
    playErrorFeedback(element) {
        element.classList.add('error-feedback');
        setTimeout(() => {
            element.classList.remove('error-feedback');
        }, 300);
    },

    /**
     * 获取满意度等级
     * @param {number} satisfaction - 满意度值 (0-100)
     * @returns {string} 等级 (high, medium, low)
     */
    getSatisfactionLevel(satisfaction) {
        if (satisfaction >= 70) return 'high';
        if (satisfaction >= 40) return 'medium';
        return 'low';
    },

    /**
     * 深拷贝对象
     * @param {*} obj - 要拷贝的对象
     * @returns {*} 拷贝后的对象
     */
    deepClone(obj) {
        if (obj === null || typeof obj !== 'object') {
            return obj;
        }
        
        if (obj instanceof Date) {
            return new Date(obj.getTime());
        }
        
        if (obj instanceof Array) {
            return obj.map(item => this.deepClone(item));
        }
        
        if (typeof obj === 'object') {
            const clonedObj = {};
            for (const key in obj) {
                if (obj.hasOwnProperty(key)) {
                    clonedObj[key] = this.deepClone(obj[key]);
                }
            }
            return clonedObj;
        }
    },

    /**
     * 计算两点之间的距离
     * @param {Object} point1 - 点1 {x, y}
     * @param {Object} point2 - 点2 {x, y}
     * @returns {number} 距离
     */
    getDistance(point1, point2) {
        return Math.sqrt(
            Math.pow(point2.x - point1.x, 2) + 
            Math.pow(point2.y - point1.y, 2)
        );
    },

    /**
     * 检查元素是否在视口中
     * @param {HTMLElement} element - 目标元素
     * @returns {boolean} 是否在视口中
     */
    isInViewport(element) {
        const rect = element.getBoundingClientRect();
        return (
            rect.top >= 0 &&
            rect.left >= 0 &&
            rect.bottom <= (window.innerHeight || document.documentElement.clientHeight) &&
            rect.right <= (window.innerWidth || document.documentElement.clientWidth)
        );
    }
};

// 导出工具函数
window.Helpers = Helpers;