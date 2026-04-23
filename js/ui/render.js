// UI渲染器
const GameRenderer = {
    /**
     * 渲染整个游戏UI
     */
    renderGame() {
        this.renderShelves();
        this.renderPendingItems();
        this.renderTasks();
        this.updateStats();
        this.updateTimer();
        this.updateTasksCount();
    },
    
    /**
     * 渲染货架
     */
    renderShelves() {
        const shelvesContainer = document.getElementById('shelves-container');
        if (!shelvesContainer) return;
        
        const shelves = GameStateManager.getShelves();
        
        // 清空容器
        shelvesContainer.innerHTML = '';
        
        // 渲染每个货架
        shelves.forEach(shelf => {
            const shelfElement = this.createShelfElement(shelf);
            shelvesContainer.appendChild(shelfElement);
        });
    },
    
    /**
     * 创建货架元素
     * @param {Shelf} shelf - 货架对象
     * @returns {HTMLElement} 货架元素
     */
    createShelfElement(shelf) {
        const shelfElement = Helpers.createElement('div', {
            className: `shelf ${shelf.isFull ? 'full' : ''}`,
            'data-shelf-id': shelf.id,
            'data-category-id': shelf.categoryId,
            style: {
                '--category-color': shelf.color
            }
        });
        
        // 货架头部
        const headerElement = Helpers.createElement('div', {
            className: 'shelf-header'
        });
        
        headerElement.appendChild(Helpers.createElement('span', {
            className: 'shelf-name',
            innerHTML: `${shelf.icon} ${shelf.name}`
        }));
        
        headerElement.appendChild(Helpers.createElement('span', {
            className: 'shelf-capacity',
            innerHTML: `${shelf.currentCount}/${shelf.capacity}`
        }));
        
        shelfElement.appendChild(headerElement);
        
        // 货架内容区域
        const itemsContainer = Helpers.createElement('div', {
            className: 'shelf-items'
        });
        
        // 渲染货架上的商品
        shelf.items.forEach(item => {
            const itemElement = this.createShelfItemElement(item);
            itemsContainer.appendChild(itemElement);
        });
        
        shelfElement.appendChild(itemsContainer);
        
        return shelfElement;
    },
    
    /**
     * 创建货架商品元素
     * @param {Item} item - 商品对象
     * @returns {HTMLElement} 商品元素
     */
    createShelfItemElement(item) {
        return Helpers.createElement('div', {
            className: 'shelf-item',
            'data-item-id': item.id,
            innerHTML: `
                <span class="shelf-item-icon">${item.icon}</span>
                <span>${item.name}</span>
            `
        });
    },
    
    /**
     * 渲染待上架商品
     */
    renderPendingItems() {
        const itemsList = document.getElementById('items-list');
        if (!itemsList) return;
        
        const items = GameStateManager.getPendingItems();
        
        // 清空容器
        itemsList.innerHTML = '';
        
        // 渲染每个商品
        items.forEach(item => {
            const itemElement = this.createPendingItemElement(item);
            itemsList.appendChild(itemElement);
        });
    },
    
    /**
     * 创建待上架商品元素
     * @param {Item} item - 商品对象
     * @returns {HTMLElement} 商品元素
     */
    createPendingItemElement(item) {
        const itemElement = Helpers.createElement('div', {
            className: 'item-card',
            'data-item-id': item.id,
            'data-category-id': item.categoryId,
            draggable: false
        });
        
        // 商品图标
        itemElement.appendChild(Helpers.createElement('div', {
            className: 'item-icon',
            innerHTML: item.icon
        }));
        
        // 商品名称
        itemElement.appendChild(Helpers.createElement('div', {
            className: 'item-name',
            innerHTML: item.name
        }));
        
        // 商品分类
        itemElement.appendChild(Helpers.createElement('div', {
            className: 'item-category',
            innerHTML: item.categoryName
        }));
        
        // 绑定拖拽事件
        DragManager.bindDragEvents(itemElement, item);
        
        return itemElement;
    },
    
    /**
     * 渲染任务列表
     */
    renderTasks() {
        const tasksList = document.getElementById('tasks-list');
        if (!tasksList) return;
        
        const tasks = GameStateManager.getActiveTasks();
        
        // 清空容器
        tasksList.innerHTML = '';
        
        // 过滤掉已完成和已过期的任务
        const activeTasks = tasks.filter(task => !task.isCompleted && !task.isExpired);
        
        if (activeTasks.length === 0) {
            // 没有活跃任务时显示提示
            tasksList.appendChild(Helpers.createElement('div', {
                style: {
                    padding: '20px',
                    textAlign: 'center',
                    color: '#a0a0a0',
                    fontStyle: 'italic'
                },
                innerHTML: '暂无待处理任务'
            }));
            return;
        }
        
        // 渲染每个任务
        activeTasks.forEach(task => {
            const taskElement = this.createTaskElement(task);
            tasksList.appendChild(taskElement);
        });
    },
    
    /**
     * 创建任务元素
     * @param {Task} task - 任务对象
     * @returns {HTMLElement} 任务元素
     */
    createTaskElement(task) {
        const isUrgent = task.isUrgent;
        
        const taskElement = Helpers.createElement('div', {
            className: `task-card ${isUrgent ? 'urgent' : ''}`,
            'data-task-id': task.id
        });
        
        // 任务头部
        const headerElement = Helpers.createElement('div', {
            className: 'task-header'
        });
        
        headerElement.appendChild(Helpers.createElement('span', {
            className: 'task-type',
            innerHTML: `${task.typeInfo.icon} ${task.typeInfo.name}`
        }));
        
        if (isUrgent) {
            headerElement.appendChild(Helpers.createElement('span', {
                className: 'task-urgency',
                innerHTML: '紧急!'
            }));
        }
        
        taskElement.appendChild(headerElement);
        
        // 任务描述
        taskElement.appendChild(Helpers.createElement('div', {
            className: 'task-description',
            innerHTML: task.description
        }));
        
        // 任务计时器
        taskElement.appendChild(Helpers.createElement('div', {
            className: 'task-timer',
            innerHTML: `剩余时间: ${Helpers.formatTime(task.remainingTime)}`
        }));
        
        // 绑定点击事件（手动处理任务）
        taskElement.addEventListener('click', () => {
            if (GameStateManager.isPlaying()) {
                // 显示提示
                Helpers.showNotification('点击处理任务需要先拖拽对应商品到货架', 'info');
            }
        });
        
        return taskElement;
    },
    
    /**
     * 更新统计信息
     */
    updateStats() {
        const stats = GameStateManager.getStats();
        
        // 更新分数
        const scoreDisplay = document.getElementById('score-display');
        if (scoreDisplay) {
            scoreDisplay.textContent = stats.score;
        }
        
        // 更新营业额
        const revenueDisplay = document.getElementById('revenue-display');
        if (revenueDisplay) {
            revenueDisplay.textContent = Helpers.formatCurrency(stats.revenue);
        }
        
        // 更新满意度
        const satisfactionDisplay = document.getElementById('satisfaction-display');
        const satisfactionFill = document.getElementById('satisfaction-fill');
        
        if (satisfactionDisplay) {
            satisfactionDisplay.textContent = `${Math.round(stats.satisfaction)}%`;
        }
        
        if (satisfactionFill) {
            satisfactionFill.style.width = `${Math.max(0, Math.min(100, stats.satisfaction))}%`;
            
            // 根据满意度设置颜色
            satisfactionFill.className = 'satisfaction-fill';
            const level = Helpers.getSatisfactionLevel(stats.satisfaction);
            satisfactionFill.classList.add(level);
        }
    },
    
    /**
     * 更新计时器
     */
    updateTimer() {
        const timerDisplay = document.getElementById('timer-display');
        if (!timerDisplay) return;
        
        const remainingTime = GameStateManager.currentGame.remainingTime;
        timerDisplay.textContent = Helpers.formatTime(remainingTime);
        
        // 剩余时间少于30秒时高亮显示
        if (remainingTime <= 30) {
            timerDisplay.style.color = '#ff6b6b';
            timerDisplay.style.animation = 'pulse 1s infinite';
        } else if (remainingTime <= 60) {
            timerDisplay.style.color = '#feca57';
            timerDisplay.style.animation = '';
        } else {
            timerDisplay.style.color = '';
            timerDisplay.style.animation = '';
        }
    },
    
    /**
     * 更新任务计数
     */
    updateTasksCount() {
        const tasksCount = document.getElementById('tasks-count');
        if (!tasksCount) return;
        
        const tasks = GameStateManager.getActiveTasks();
        const activeTasks = tasks.filter(task => !task.isCompleted && !task.isExpired);
        
        tasksCount.textContent = activeTasks.length;
    },
    
    /**
     * 渲染结算页
     */
    renderResultPage() {
        const finalScore = GameLogic.calculateFinalScore();
        const stats = finalScore.baseStats;
        
        // 最终分数
        const finalScoreElement = document.getElementById('final-score');
        if (finalScoreElement) {
            finalScoreElement.textContent = finalScore.totalScore;
            finalScoreElement.style.color = finalScore.ratingColor;
        }
        
        // 总营业额
        const finalRevenueElement = document.getElementById('final-revenue');
        if (finalRevenueElement) {
            finalRevenueElement.textContent = Helpers.formatCurrency(stats.revenue);
        }
        
        // 平均满意度
        const finalSatisfactionElement = document.getElementById('final-satisfaction');
        if (finalSatisfactionElement) {
            finalSatisfactionElement.textContent = `${Math.round(stats.satisfaction)}%`;
        }
        
        // 处理任务数
        const finalTasksElement = document.getElementById('final-tasks');
        if (finalTasksElement) {
            finalTasksElement.textContent = stats.tasksCompleted;
        }
        
        // 正确上架商品
        const finalItemsElement = document.getElementById('final-items');
        if (finalItemsElement) {
            finalItemsElement.textContent = stats.correctPlacements;
        }
        
        // 放错商品
        const finalMistakesElement = document.getElementById('final-mistakes');
        if (finalMistakesElement) {
            finalMistakesElement.textContent = stats.wrongPlacements;
            if (stats.wrongPlacements > 0) {
                finalMistakesElement.classList.add('negative');
            }
        }
        
        // 评价消息
        const resultMessageElement = document.getElementById('result-message');
        if (resultMessageElement) {
            resultMessageElement.innerHTML = `
                <div style="font-size: 2rem; margin-bottom: 15px; color: ${finalScore.ratingColor};">
                    评级: ${finalScore.rating}</div>
                <div>${finalScore.message}</div>
                <div style="margin-top: 15px; font-size: 0.9rem; color: #a0a0a0;">
                    分数明细：基础分 ${stats.score} + 满意度奖励 ${finalScore.satisfactionBonus} + 
                    任务奖励 ${finalScore.taskBonus} + 上架奖励 ${finalScore.placementBonus}
                </div>
            `;
        }
    },
    
    /**
     * 高亮元素
     * @param {HTMLElement} element - 元素
     * @param {string} type - 高亮类型 (success, error)
     */
    highlightElement(element, type) {
        if (type === 'success') {
            Helpers.playSuccessFeedback(element);
        } else {
            Helpers.playErrorFeedback(element);
        }
    },
    
    /**
     * 更新货架状态
     * @param {string} shelfId - 货架ID
     */
    updateShelf(shelfId) {
        const shelf = GameStateManager.currentGame.getShelfById(shelfId);
        if (!shelf) return;
        
        // 重新渲染整个货架区域
        this.renderShelves();
    }
};

// 导出UI渲染器
window.GameRenderer = GameRenderer;