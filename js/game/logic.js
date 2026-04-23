// 游戏核心逻辑
const GameLogic = {
    // 游戏开始时间
    startTime: null,
    
    /**
     * 启动游戏
     */
    startGame() {
        GameStateManager.startNewGame();
        this.startTime = Date.now();
        
        // 启动游戏计时器
        this.startGameTimer();
        
        // 启动商品生成计时器
        this.startItemSpawner();
        
        // 启动任务生成计时器
        this.startTaskSpawner();
        
        // 启动任务检查器
        this.startTaskChecker();
        
        // 启动满意度衰减
        this.startSatisfactionDecay();
        
        // 渲染游戏UI
        GameRenderer.renderGame();
    },
    
    /**
     * 启动游戏计时器
     */
    startGameTimer() {
        GameStateManager.currentGame.timerInterval = setInterval(() => {
            if (!GameStateManager.isPlaying()) return;
            
            // 更新剩余时间
            GameStateManager.currentGame.remainingTime--;
            
            // 更新UI
            GameRenderer.updateTimer();
            
            // 检查游戏是否结束
            if (GameStateManager.currentGame.remainingTime <= 0) {
                this.endGame();
            }
        }, 1000);
    },
    
    /**
     * 启动商品生成器
     */
    startItemSpawner() {
        // 立即生成第一个商品
        setTimeout(() => {
            this.spawnNewItem();
        }, 2000);
        
        // 定时生成商品
        GameStateManager.currentGame.itemSpawnInterval = setInterval(() => {
            if (!GameStateManager.isPlaying()) return;
            
            this.spawnNewItem();
        }, GAME_CONFIG.ITEM_SPAWN_INTERVAL);
    },
    
    /**
     * 生成新商品
     */
    spawnNewItem() {
        const item = GameStateManager.createRandomItem();
        if (item && GameStateManager.currentGame.addPendingItem(item)) {
            // 渲染新商品
            GameRenderer.renderPendingItems();
            
            // 显示通知
            Helpers.showNotification(`新商品到货：${item.name}`, 'info');
        }
    },
    
    /**
     * 启动任务生成器
     */
    startTaskSpawner() {
        // 延迟生成第一个任务
        setTimeout(() => {
            this.spawnNewTask();
        }, 5000);
        
        // 定时生成任务
        GameStateManager.currentGame.taskSpawnInterval = setInterval(() => {
            if (!GameStateManager.isPlaying()) return;
            
            this.spawnNewTask();
        }, GAME_CONFIG.TASK_SPAWN_INTERVAL);
    },
    
    /**
     * 生成新任务
     */
    spawnNewTask() {
        const task = GameStateManager.createRandomTask();
        if (task && GameStateManager.currentGame.addTask(task)) {
            // 渲染新任务
            GameRenderer.renderTasks();
            
            // 更新任务计数
            GameRenderer.updateTasksCount();
            
            // 显示通知
            Helpers.showNotification(`新任务：${task.description}`, 'info');
        }
    },
    
    /**
     * 启动任务检查器
     */
    startTaskChecker() {
        // 每秒检查任务是否过期
        setInterval(() => {
            if (!GameStateManager.isPlaying()) return;
            
            this.checkExpiredTasks();
        }, 1000);
    },
    
    /**
     * 检查过期任务
     */
    checkExpiredTasks() {
        const tasks = GameStateManager.getActiveTasks();
        const expiredTasks = [];
        
        for (const task of tasks) {
            if (!task.isCompleted && !task.isExpired && task.remainingTime <= 0) {
                // 任务过期
                task.expire();
                expiredTasks.push(task);
                
                // 记录任务过期
                GameStateManager.currentGame.stats.recordTaskExpired();
            }
        }
        
        if (expiredTasks.length > 0) {
            // 更新UI
            GameRenderer.renderTasks();
            GameRenderer.updateStats();
            
            // 显示通知
            for (const task of expiredTasks) {
                Helpers.showNotification(`任务超时：${task.description}`, 'error');
            }
        }
    },
    
    /**
     * 启动满意度衰减
     */
    startSatisfactionDecay() {
        setInterval(() => {
            if (!GameStateManager.isPlaying()) return;
            
            // 满意度自然衰减
            GameStateManager.currentGame.stats.updateSatisfaction(
                -GAME_CONFIG.SATISFACTION_DECAY_RATE
            );
            
            // 更新UI
            GameRenderer.updateStats();
        }, 1000);
    },
    
    /**
     * 处理商品放置
     * @param {string} itemId - 商品ID
     * @param {string} shelfId - 货架ID
     * @returns {boolean} 是否成功放置
     */
    placeItem(itemId, shelfId) {
        const item = GameStateManager.currentGame.removePendingItem(itemId);
        if (!item) {
            Helpers.showNotification('商品不存在', 'error');
            return false;
        }
        
        const shelf = GameStateManager.currentGame.getShelfById(shelfId);
        if (!shelf) {
            // 将商品放回待上架列表
            GameStateManager.currentGame.addPendingItem(item);
            Helpers.showNotification('货架不存在', 'error');
            return false;
        }
        
        // 检查是否可以放置
        if (!shelf.canAddItem(item)) {
            // 将商品放回待上架列表
            GameStateManager.currentGame.addPendingItem(item);
            
            if (shelf.isFull) {
                Helpers.showNotification('货架已满', 'error');
            } else {
                // 放错位置
                GameStateManager.currentGame.stats.recordWrongPlacement();
                Helpers.showNotification(`商品${item.name}不属于${shelf.name}`, 'error');
            }
            
            // 更新UI
            GameRenderer.updateStats();
            return false;
        }
        
        // 正确放置商品
        shelf.addItem(item);
        GameStateManager.currentGame.stats.recordCorrectPlacement();
        
        // 检查是否完成相关任务
        this.checkCompletedTasks(item, shelf);
        
        // 保存状态
        GameStateManager.saveState();
        
        // 更新UI
        GameRenderer.renderPendingItems();
        GameRenderer.renderShelves();
        GameRenderer.updateStats();
        
        // 显示成功通知
        Helpers.showNotification(`${item.name} 上架成功！+${GAME_CONFIG.CORRECT_PLACE_SCORE}分`, 'success');
        
        return true;
    },
    
    /**
     * 检查已完成的任务
     * @param {Item} item - 商品
     * @param {Shelf} shelf - 货架
     */
    checkCompletedTasks(item, shelf) {
        const tasks = GameStateManager.getActiveTasks();
        
        for (const task of tasks) {
            if (task.isCompleted || task.isExpired) continue;
            
            let isCompleted = false;
            
            switch (task.type) {
                case 'RESTOCK':
                    // 补货任务：检查是否是对应货架
                    if (task.targetInfo.shelfId === shelf.id) {
                        isCompleted = true;
                    }
                    break;
                    
                case 'EXPIRING':
                case 'OUT_OF_STOCK':
                    // 临期或缺货任务：检查是否是对应商品和分类
                    if (task.targetInfo.categoryId === item.categoryId) {
                        isCompleted = true;
                    }
                    break;
            }
            
            if (isCompleted) {
                this.completeTask(task.id);
            }
        }
    },
    
    /**
     * 完成任务
     * @param {string} taskId - 任务ID
     * @returns {boolean} 是否成功完成
     */
    completeTask(taskId) {
        const task = GameStateManager.currentGame.getTaskById(taskId);
        if (!task) {
            Helpers.showNotification('任务不存在', 'error');
            return false;
        }
        
        if (task.isCompleted) {
            Helpers.showNotification('任务已完成', 'info');
            return false;
        }
        
        if (task.isExpired) {
            Helpers.showNotification('任务已过期', 'error');
            return false;
        }
        
        // 完成任务
        task.complete();
        GameStateManager.currentGame.stats.recordTaskCompleted();
        
        // 从活跃任务中移除
        setTimeout(() => {
            GameStateManager.currentGame.removeTask(taskId);
            GameRenderer.renderTasks();
            GameRenderer.updateTasksCount();
        }, 1000);
        
        // 保存状态
        GameStateManager.saveState();
        
        // 更新UI
        GameRenderer.updateStats();
        
        // 显示成功通知
        Helpers.showNotification(`任务完成：${task.description} +${GAME_CONFIG.TASK_COMPLETE_SCORE}分`, 'success');
        
        return true;
    },
    
    /**
     * 手动处理任务
     * @param {string} taskId - 任务ID
     * @returns {boolean} 是否成功处理
     */
    handleTaskManually(taskId) {
        const task = GameStateManager.currentGame.getTaskById(taskId);
        if (!task) {
            Helpers.showNotification('任务不存在', 'error');
            return false;
        }
        
        if (task.isCompleted) {
            Helpers.showNotification('任务已完成', 'info');
            return false;
        }
        
        if (task.isExpired) {
            Helpers.showNotification('任务已过期', 'error');
            return false;
        }
        
        // 检查任务类型并执行相应操作
        switch (task.type) {
            case 'RESTOCK':
                // 补货任务：需要在对应货架添加商品
                const shelf = GameStateManager.currentGame.getShelfById(task.targetInfo.shelfId);
                if (shelf && !shelf.isFull) {
                    // 创建一个随机商品
                    const category = CATEGORIES[shelf.categoryId.toUpperCase()];
                    if (category) {
                        const itemData = Helpers.randomChoice(category.items);
                        if (itemData) {
                            const item = new Item(itemData, shelf.categoryId);
                            shelf.addItem(item);
                            this.completeTask(taskId);
                            GameRenderer.renderShelves();
                            return true;
                        }
                    }
                }
                Helpers.showNotification('无法完成补货任务，请先清理货架', 'error');
                return false;
                
            case 'EXPIRING':
            case 'OUT_OF_STOCK':
                // 临期或缺货任务：需要上架对应商品
                // 检查是否有待上架的对应商品
                const pendingItems = GameStateManager.getPendingItems();
                const matchingItem = pendingItems.find(item => 
                    item.categoryId === task.targetInfo.categoryId
                );
                
                if (matchingItem) {
                    // 找到对应商品，放置到对应货架
                    const targetShelf = GameStateManager.currentGame.getShelfByCategory(
                        task.targetInfo.categoryId
                    );
                    if (targetShelf && !targetShelf.isFull) {
                        return this.placeItem(matchingItem.id, targetShelf.id);
                    }
                }
                
                Helpers.showNotification(`需要先获取${task.targetInfo.categoryName}商品`, 'info');
                return false;
                
            default:
                Helpers.showNotification('未知任务类型', 'error');
                return false;
        }
    },
    
    /**
     * 结束游戏
     */
    endGame() {
        GameStateManager.endGame();
        
        // 跳转到结算页
        GameUI.showResultPage();
    },
    
    /**
     * 计算最终评分
     * @returns {Object} 最终评分信息
     */
    calculateFinalScore() {
        const stats = GameStateManager.getStats();
        
        // 计算基础分
        let totalScore = stats.score;
        
        // 满意度奖励
        const satisfactionBonus = Math.floor(stats.satisfaction * 0.5);
        totalScore += satisfactionBonus;
        
        // 任务完成奖励
        const taskBonus = stats.tasksCompleted * 10;
        totalScore += taskBonus;
        
        // 正确放置奖励
        const placementBonus = stats.correctPlacements * 2;
        totalScore += placementBonus;
        
        // 确定评级
        let rating = 'D';
        let ratingColor = '#ff6b6b';
        
        if (totalScore >= 500) {
            rating = 'S';
            ratingColor = '#feca57';
        } else if (totalScore >= 350) {
            rating = 'A';
            ratingColor = '#4ecdc4';
        } else if (totalScore >= 200) {
            rating = 'B';
            ratingColor = '#54a0ff';
        } else if (totalScore >= 100) {
            rating = 'C';
            ratingColor = '#a0a0a0';
        }
        
        // 生成评价消息
        let message = '';
        if (rating === 'S') {
            message = '太棒了！你是一位出色的夜班理货员！顾客们都非常满意，便利店的营业额创历史新高！';
        } else if (rating === 'A') {
            message = '表现优秀！你很好地完成了夜班理货工作，顾客满意度较高，营业额也不错。';
        } else if (rating === 'B') {
            message = '表现良好。虽然有一些小失误，但整体工作完成得还可以，继续努力！';
        } else if (rating === 'C') {
            message = '表现一般。需要提高工作效率，及时处理任务，注意商品的正确摆放。';
        } else {
            message = '需要改进。夜班理货工作没有达到预期，建议多练习，熟悉商品分类和任务处理流程。';
        }
        
        return {
            totalScore,
            satisfactionBonus,
            taskBonus,
            placementBonus,
            rating,
            ratingColor,
            message,
            baseStats: stats
        };
    }
};

// 导出游戏逻辑
window.GameLogic = GameLogic;