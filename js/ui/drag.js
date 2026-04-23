// 拖拽交互管理器
const DragManager = {
    // 当前拖拽的元素
    draggedElement: null,
    
    // 当前拖拽的商品数据
    draggedItem: null,
    
    // 拖拽开始时的位置
    dragStartX: 0,
    dragStartY: 0,
    
    // 拖拽过程中的偏移量
    dragOffsetX: 0,
    dragOffsetY: 0,
    
    // 拖拽幽灵元素
    ghostElement: null,
    
    // 拖拽开始时间
    dragStartTime: null,
    
    // 最大拖拽时间（毫秒）
    MAX_DRAG_TIME: 10000,
    
    /**
     * 初始化拖拽管理器
     */
    init() {
        // 绑定全局事件
        document.addEventListener('mousemove', this.handleMouseMove.bind(this));
        document.addEventListener('mouseup', this.handleMouseUp.bind(this));
        
        // 触摸事件
        document.addEventListener('touchmove', this.handleTouchMove.bind(this));
        document.addEventListener('touchend', this.handleTouchEnd.bind(this));
    },
    
    /**
     * 开始拖拽
     * @param {Event} event - 鼠标/触摸事件
     * @param {HTMLElement} element - 拖拽元素
     * @param {Object} item - 商品数据
     */
    startDrag(event, element, item) {
        if (!GameStateManager.isPlaying()) return;
        
        // 阻止默认行为
        event.preventDefault();
        
        // 记录拖拽元素和数据
        this.draggedElement = element;
        this.draggedItem = item;
        
        // 记录拖拽开始时间
        this.dragStartTime = Date.now();
        
        // 获取鼠标/触摸位置
        const clientX = event.clientX || event.touches[0].clientX;
        const clientY = event.clientY || event.touches[0].clientY;
        
        // 获取元素位置
        const rect = element.getBoundingClientRect();
        this.dragStartX = clientX;
        this.dragStartY = clientY;
        this.dragOffsetX = clientX - rect.left;
        this.dragOffsetY = clientY - rect.top;
        
        // 添加拖拽样式
        element.classList.add('dragging');
        
        // 创建幽灵元素
        this.createGhostElement(element);
        
        // 高亮所有可放置的货架
        this.highlightDropZones(true);
        
        // 开始拖拽超时检查
        this.startDragTimeoutCheck();
    },
    
    /**
     * 创建幽灵元素
     * @param {HTMLElement} sourceElement - 源元素
     */
    createGhostElement(sourceElement) {
        // 移除旧的幽灵元素
        this.removeGhostElement();
        
        // 创建新的幽灵元素
        this.ghostElement = sourceElement.cloneNode(true);
        this.ghostElement.id = 'drag-ghost';
        
        // 设置样式
        Object.assign(this.ghostElement.style, {
            position: 'fixed',
            pointerEvents: 'none',
            zIndex: '1000',
            opacity: '0.9',
            transform: 'rotate(-5deg)',
            boxShadow: '0 10px 30px rgba(0, 0, 0, 0.3)',
            cursor: 'grabbing'
        });
        
        // 添加到DOM
        document.body.appendChild(this.ghostElement);
        
        // 初始位置
        this.updateGhostPosition(
            this.dragStartX - this.dragOffsetX,
            this.dragStartY - this.dragOffsetY
        );
    },
    
    /**
     * 移除幽灵元素
     */
    removeGhostElement() {
        if (this.ghostElement) {
            if (this.ghostElement.parentNode) {
                this.ghostElement.parentNode.removeChild(this.ghostElement);
            }
            this.ghostElement = null;
        }
    },
    
    /**
     * 更新幽灵元素位置
     * @param {number} x - X坐标
     * @param {number} y - Y坐标
     */
    updateGhostPosition(x, y) {
        if (this.ghostElement) {
            this.ghostElement.style.left = `${x}px`;
            this.ghostElement.style.top = `${y}px`;
        }
    },
    
    /**
     * 处理鼠标移动
     * @param {MouseEvent} event - 鼠标事件
     */
    handleMouseMove(event) {
        if (!this.draggedElement) return;
        
        const clientX = event.clientX;
        const clientY = event.clientY;
        
        this.updateDragPosition(clientX, clientY);
    },
    
    /**
     * 处理触摸移动
     * @param {TouchEvent} event - 触摸事件
     */
    handleTouchMove(event) {
        if (!this.draggedElement) return;
        
        event.preventDefault();
        
        const touch = event.touches[0];
        const clientX = touch.clientX;
        const clientY = touch.clientY;
        
        this.updateDragPosition(clientX, clientY);
    },
    
    /**
     * 更新拖拽位置
     * @param {number} clientX - 客户区X坐标
     * @param {number} clientY - 客户区Y坐标
     */
    updateDragPosition(clientX, clientY) {
        // 更新幽灵元素位置
        this.updateGhostPosition(
            clientX - this.dragOffsetX,
            clientY - this.dragOffsetY
        );
        
        // 检测悬停的货架
        this.checkHoveredShelf(clientX, clientY);
    },
    
    /**
     * 检测悬停的货架
     * @param {number} clientX - 客户区X坐标
     * @param {number} clientY - 客户区Y坐标
     */
    checkHoveredShelf(clientX, clientY) {
        const shelves = document.querySelectorAll('.shelf:not(.full)');
        let hoveredShelf = null;
        
        // 遍历所有货架，查找鼠标悬停的货架
        for (const shelf of shelves) {
            const rect = shelf.getBoundingClientRect();
            
            if (
                clientX >= rect.left &&
                clientX <= rect.right &&
                clientY >= rect.top &&
                clientY <= rect.bottom
            ) {
                hoveredShelf = shelf;
                break;
            }
        }
        
        // 更新货架状态
        document.querySelectorAll('.shelf.drag-over').forEach(shelf => {
            shelf.classList.remove('drag-over');
        });
        
        if (hoveredShelf) {
            // 检查是否可以放置
            const shelfId = hoveredShelf.dataset.shelfId;
            const shelf = GameStateManager.currentGame.getShelfById(shelfId);
            
            if (shelf && this.draggedItem && shelf.canAddItem(this.draggedItem)) {
                hoveredShelf.classList.add('drag-over');
            }
        }
    },
    
    /**
     * 处理鼠标松开
     * @param {MouseEvent} event - 鼠标事件
     */
    handleMouseUp(event) {
        if (!this.draggedElement) return;
        
        const clientX = event.clientX;
        const clientY = event.clientY;
        
        this.finishDrag(clientX, clientY);
    },
    
    /**
     * 处理触摸结束
     * @param {TouchEvent} event - 触摸事件
     */
    handleTouchEnd(event) {
        if (!this.draggedElement) return;
        
        const touch = event.changedTouches[0];
        const clientX = touch.clientX;
        const clientY = touch.clientY;
        
        this.finishDrag(clientX, clientY);
    },
    
    /**
     * 完成拖拽
     * @param {number} clientX - 客户区X坐标
     * @param {number} clientY - 客户区Y坐标
     */
    finishDrag(clientX, clientY) {
        // 检查拖拽是否超时
        const dragDuration = Date.now() - this.dragStartTime;
        if (dragDuration > this.MAX_DRAG_TIME) {
            // 拖拽超时
            GameStateManager.currentGame.stats.updateScore(GAME_CONFIG.DRAG_TIMEOUT_SCORE);
            GameRenderer.updateStats();
            Helpers.showNotification('拖拽时间过长，扣分', 'error');
        }
        
        // 检测是否放置在货架上
        const shelves = document.querySelectorAll('.shelf');
        let placed = false;
        
        for (const shelf of shelves) {
            const rect = shelf.getBoundingClientRect();
            
            if (
                clientX >= rect.left &&
                clientX <= rect.right &&
                clientY >= rect.top &&
                clientY <= rect.bottom
            ) {
                // 尝试放置商品
                const shelfId = shelf.dataset.shelfId;
                if (this.draggedItem) {
                    placed = GameLogic.placeItem(this.draggedItem.id, shelfId);
                    
                    // 播放反馈动画
                    if (placed) {
                        Helpers.playSuccessFeedback(shelf);
                    } else {
                        Helpers.playErrorFeedback(shelf);
                    }
                }
                break;
            }
        }
        
        // 清理拖拽状态
        this.cleanupDrag();
        
        // 移除货架高亮
        this.highlightDropZones(false);
    },
    
    /**
     * 清理拖拽状态
     */
    cleanupDrag() {
        if (this.draggedElement) {
            this.draggedElement.classList.remove('dragging');
            this.draggedElement = null;
        }
        
        this.draggedItem = null;
        this.removeGhostElement();
        
        // 清除超时检查
        this.stopDragTimeoutCheck();
    },
    
    /**
     * 高亮可放置区域
     * @param {boolean} highlight - 是否高亮
     */
    highlightDropZones(highlight) {
        const shelves = document.querySelectorAll('.shelf');
        
        shelves.forEach(shelf => {
            if (highlight) {
                shelf.style.transition = 'all 0.3s ease';
            } else {
                shelf.classList.remove('drag-over');
            }
        });
    },
    
    /**
     * 开始拖拽超时检查
     */
    startDragTimeoutCheck() {
        this.dragTimeoutInterval = setInterval(() => {
            if (!this.draggedElement) {
                this.stopDragTimeoutCheck();
                return;
            }
            
            const elapsed = Date.now() - this.dragStartTime;
            const remaining = this.MAX_DRAG_TIME - elapsed;
            
            if (remaining <= 3000 && remaining > 0) {
                // 剩余3秒时显示警告
                if (this.ghostElement) {
                    this.ghostElement.style.borderColor = '#ff6b6b';
                    this.ghostElement.style.animation = 'pulse 0.5s infinite';
                }
            }
        }, 500);
    },
    
    /**
     * 停止拖拽超时检查
     */
    stopDragTimeoutCheck() {
        if (this.dragTimeoutInterval) {
            clearInterval(this.dragTimeoutInterval);
            this.dragTimeoutInterval = null;
        }
    },
    
    /**
     * 绑定元素的拖拽事件
     * @param {HTMLElement} element - 元素
     * @param {Object} item - 商品数据
     */
    bindDragEvents(element, item) {
        // 鼠标事件
        element.addEventListener('mousedown', (event) => {
            this.startDrag(event, element, item);
        });
        
        // 触摸事件
        element.addEventListener('touchstart', (event) => {
            this.startDrag(event, element, item);
        }, { passive: false });
    }
};

// 导出拖拽管理器
window.DragManager = DragManager;