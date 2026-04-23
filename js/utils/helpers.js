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
     * 通知管理器 - 改进版
     * 支持多位置、队列机制、避免重叠
     */
    NotificationManager: {
        // 通知位置枚举
        POSITIONS: {
            TOP_RIGHT: 'top-right',
            BOTTOM_RIGHT: 'bottom-right',
            TOP_CENTER: 'top-center'
        },

        // 通知优先级
        PRIORITY: {
            HIGH: 'high',
            MEDIUM: 'medium',
            LOW: 'low'
        },

        // 每个位置的通知队列
        queues: {
            'top-right': [],
            'bottom-right': [],
            'top-center': []
        },

        // 每个位置当前显示的通知
        activeNotifications: {
            'top-right': [],
            'bottom-right': [],
            'top-center': []
        },

        // 每个位置最大同时显示数量
        maxPerPosition: {
            'top-right': 2,
            'bottom-right': 2,
            'top-center': 1
        },

        // 通知显示时长（毫秒）
        displayDuration: {
            success: 4000,
            error: 5000,
            info: 3000,
            warning: 4000
        },

        /**
         * 初始化通知管理器
         */
        init() {
            // 创建所有位置的容器
            this.createContainer(this.POSITIONS.TOP_RIGHT);
            this.createContainer(this.POSITIONS.BOTTOM_RIGHT);
            this.createContainer(this.POSITIONS.TOP_CENTER);
        },

        /**
         * 创建通知容器
         * @param {string} position - 位置
         */
        createContainer(position) {
            const containerId = `notification-container-${position}`;
            let container = document.getElementById(containerId);
            
            if (container) return container;

            const positionStyles = {
                'top-right': {
                    top: '80px',
                    right: '20px',
                    left: 'auto'
                },
                'bottom-right': {
                    bottom: '20px',
                    right: '20px',
                    top: 'auto',
                    left: 'auto'
                },
                'top-center': {
                    top: '80px',
                    left: '50%',
                    transform: 'translateX(-50%)',
                    right: 'auto'
                }
            };

            container = Helpers.createElement('div', {
                id: containerId,
                className: `notification-container notification-container-${position}`,
                style: {
                    position: 'fixed',
                    zIndex: '9999',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '12px',
                    pointerEvents: 'none',
                    maxWidth: '350px',
                    ...positionStyles[position]
                }
            });

            document.body.appendChild(container);
            return container;
        },

        /**
         * 获取容器
         * @param {string} position - 位置
         * @returns {HTMLElement} 容器元素
         */
        getContainer(position) {
            const containerId = `notification-container-${position}`;
            let container = document.getElementById(containerId);
            if (!container) {
                container = this.createContainer(position);
            }
            return container;
        },

        /**
         * 根据通知类型获取默认位置
         * @param {string} type - 通知类型
         * @returns {string} 位置
         */
        getDefaultPosition(type) {
            switch (type) {
                case 'success':
                case 'error':
                case 'warning':
                    return this.POSITIONS.TOP_RIGHT;
                case 'info':
                    return this.POSITIONS.BOTTOM_RIGHT;
                default:
                    return this.POSITIONS.BOTTOM_RIGHT;
            }
        },

        /**
         * 获取通知图标
         * @param {string} type - 通知类型
         * @returns {string} 图标
         */
        getNotificationIcon(type) {
            const icons = {
                success: '✓',
                error: '✕',
                warning: '⚠',
                info: 'ℹ'
            };
            return icons[type] || icons.info;
        },

        /**
         * 显示通知
         * @param {string} message - 消息内容
         * @param {string} type - 类型 (success, error, info, warning)
         * @param {Object} options - 选项
         * @param {string} options.position - 位置
         * @param {number} options.duration - 显示时长（毫秒）
         * @param {string} options.priority - 优先级
         */
        show(message, type = 'info', options = {}) {
            // 确保初始化
            if (!document.getElementById(`notification-container-${this.POSITIONS.TOP_RIGHT}`)) {
                this.init();
            }

            const position = options.position || this.getDefaultPosition(type);
            const duration = options.duration || this.displayDuration[type] || 3000;
            const priority = options.priority || this.PRIORITY.MEDIUM;

            const notificationData = {
                id: `notification-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
                message,
                type,
                position,
                duration,
                priority,
                createdAt: Date.now()
            };

            // 检查当前位置的活跃通知数量
            const activeCount = this.activeNotifications[position].length;
            const maxCount = this.maxPerPosition[position];

            if (activeCount >= maxCount) {
                // 如果高优先级，可以替换低优先级的
                if (priority === this.PRIORITY.HIGH) {
                    const lowPriorityIndex = this.activeNotifications[position].findIndex(
                        n => n.priority === this.PRIORITY.LOW
                    );
                    if (lowPriorityIndex !== -1) {
                        this.removeNotification(
                            this.activeNotifications[position][lowPriorityIndex].id,
                            position
                        );
                    }
                }
                
                // 添加到队列
                this.queues[position].push(notificationData);
                return notificationData.id;
            }

            // 立即显示
            this.displayNotification(notificationData);
            return notificationData.id;
        },

        /**
         * 显示通知元素
         * @param {Object} notificationData - 通知数据
         */
        displayNotification(notificationData) {
            const { id, message, type, position, duration } = notificationData;
            const container = this.getContainer(position);

            // 创建通知元素
            const notification = Helpers.createElement('div', {
                id: id,
                className: `notification notification-${type}`,
                'data-notification-id': id,
                'data-position': position,
                style: {
                    pointerEvents: 'auto',
                    opacity: '0',
                    transform: 'translateX(100%)',
                    transition: 'all 0.3s ease'
                },
                innerHTML: `
                    <div class="notification-icon">${this.getNotificationIcon(type)}</div>
                    <div class="notification-content">${message}</div>
                    <button class="notification-close" aria-label="关闭">✕</button>
                `
            });

            // 添加到活跃列表
            this.activeNotifications[position].push(notificationData);

            // 添加到DOM
            container.appendChild(notification);

            // 绑定关闭按钮事件
            const closeBtn = notification.querySelector('.notification-close');
            if (closeBtn) {
                closeBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    this.removeNotification(id, position);
                });
            }

            // 显示动画
            requestAnimationFrame(() => {
                notification.style.opacity = '1';
                notification.style.transform = 'translateX(0)';
            });

            // 更新相邻通知的位置
            this.updateNotificationPositions(position);

            // 设置自动关闭
            const timeoutId = setTimeout(() => {
                this.removeNotification(id, position);
            }, duration);

            notificationData.timeoutId = timeoutId;
            notificationData.element = notification;
        },

        /**
         * 移除通知
         * @param {string} id - 通知ID
         * @param {string} position - 位置
         */
        removeNotification(id, position) {
            const activeIndex = this.activeNotifications[position].findIndex(
                n => n.id === id
            );

            if (activeIndex === -1) return;

            const notificationData = this.activeNotifications[position][activeIndex];
            const notification = notificationData.element;

            if (!notification) {
                // 从活跃列表移除
                this.activeNotifications[position].splice(activeIndex, 1);
                // 检查队列
                this.processQueue(position);
                return;
            }

            // 清除超时
            if (notificationData.timeoutId) {
                clearTimeout(notificationData.timeoutId);
            }

            // 退出动画
            notification.style.opacity = '0';
            notification.style.transform = 'translateX(100%)';

            setTimeout(() => {
                // 从DOM移除
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }

                // 从活跃列表移除
                const index = this.activeNotifications[position].findIndex(n => n.id === id);
                if (index !== -1) {
                    this.activeNotifications[position].splice(index, 1);
                }

                // 更新位置
                this.updateNotificationPositions(position);

                // 检查队列
                this.processQueue(position);
            }, 300);
        },

        /**
         * 更新通知位置（堆叠时）
         * @param {string} position - 位置
         */
        updateNotificationPositions(position) {
            const container = this.getContainer(position);
            const notifications = container.querySelectorAll('.notification');
            
            notifications.forEach((notification, index) => {
                // 新通知在下面，旧通知往上推
                // 每个通知有轻微的缩进，形成堆叠效果
                const offset = index * 8;
                notification.style.marginTop = index > 0 ? '-4px' : '0';
                notification.style.transform = `translateX(${offset}px)`;
                notification.style.zIndex = 1000 - index;
            });
        },

        /**
         * 处理队列中的通知
         * @param {string} position - 位置
         */
        processQueue(position) {
            const queue = this.queues[position];
            const activeCount = this.activeNotifications[position].length;
            const maxCount = this.maxPerPosition[position];

            if (queue.length > 0 && activeCount < maxCount) {
                // 按优先级排序
                queue.sort((a, b) => {
                    const priorityOrder = { high: 0, medium: 1, low: 2 };
                    return priorityOrder[a.priority] - priorityOrder[b.priority];
                });

                const nextNotification = queue.shift();
                this.displayNotification(nextNotification);
            }
        },

        /**
         * 清除所有通知
         */
        clearAll() {
            Object.keys(this.POSITIONS).forEach(key => {
                const position = this.POSITIONS[key];
                const container = this.getContainer(position);
                
                // 清除所有超时
                this.activeNotifications[position].forEach(notification => {
                    if (notification.timeoutId) {
                        clearTimeout(notification.timeoutId);
                    }
                });

                // 清空活跃列表和队列
                this.activeNotifications[position] = [];
                this.queues[position] = [];

                // 清空容器
                if (container) {
                    container.innerHTML = '';
                }
            });
        }
    },

    /**
     * 显示通知（简化接口，向后兼容）
     * @param {string} message - 通知消息
     * @param {string} type - 通知类型 (success, error, info)
     * @param {Object} options - 选项
     */
    showNotification(message, type = 'info', options = {}) {
        return this.NotificationManager.show(message, type, options);
    },

    /**
     * 显示成功通知
     * @param {string} message - 消息
     * @param {Object} options - 选项
     */
    showSuccess(message, options = {}) {
        return this.showNotification(message, 'success', {
            priority: this.NotificationManager.PRIORITY.HIGH,
            ...options
        });
    },

    /**
     * 显示错误通知
     * @param {string} message - 消息
     * @param {Object} options - 选项
     */
    showError(message, options = {}) {
        return this.showNotification(message, 'error', {
            priority: this.NotificationManager.PRIORITY.HIGH,
            ...options
        });
    },

    /**
     * 显示警告通知
     * @param {string} message - 消息
     * @param {Object} options - 选项
     */
    showWarning(message, options = {}) {
        return this.showNotification(message, 'warning', {
            priority: this.NotificationManager.PRIORITY.MEDIUM,
            ...options
        });
    },

    /**
     * 显示信息通知
     * @param {string} message - 消息
     * @param {Object} options - 选项
     */
    showInfo(message, options = {}) {
        return this.showNotification(message, 'info', {
            priority: this.NotificationManager.PRIORITY.LOW,
            ...options
        });
    },

    /**
     * 清除所有通知
     */
    clearNotifications() {
        this.NotificationManager.clearAll();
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