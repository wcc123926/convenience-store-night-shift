// 游戏状态管理器
const GameStateManager = {
    // 当前游戏实例
    currentGame: null,
    
    // 游戏状态历史（用于撤销/重做）
    history: [],
    historyIndex: -1,
    
    /**
     * 初始化游戏状态
     */
    init() {
        this.currentGame = new GameState();
        this.history = [];
        this.historyIndex = -1;
    },
    
    /**
     * 开始新游戏
     */
    startNewGame() {
        this.init();
        this.currentGame.initShelves();
        this.currentGame.currentState = GAME_STATES.PLAYING;
        
        // 保存初始状态
        this.saveState();
        
        // 生成初始商品
        this.spawnInitialItems();
        
        // 生成初始任务
        this.spawnInitialTasks();
    },
    
    /**
     * 生成初始商品
     */
    spawnInitialItems() {
        // 游戏开始时生成3-5个商品
        const initialCount = Helpers.randomInt(3, 5);
        for (let i = 0; i < initialCount; i++) {
            const item = this.createRandomItem();
            if (item) {
                this.currentGame.addPendingItem(item);
            }
        }
    },
    
    /**
     * 生成初始任务
     */
    spawnInitialTasks() {
        // 游戏开始时生成1-2个任务
        const initialCount = Helpers.randomInt(1, 2);
        for (let i = 0; i < initialCount; i++) {
            const task = this.createRandomTask();
            if (task) {
                this.currentGame.addTask(task);
            }
        }
    },
    
    /**
     * 创建随机商品
     * @returns {Item|null} 商品实例
     */
    createRandomItem() {
        // 随机选择一个分类
        const categoryChoice = Helpers.randomObjectChoice(CATEGORIES);
        if (!categoryChoice) return null;
        
        const category = categoryChoice.value;
        
        // 从分类中随机选择一个商品
        const itemData = Helpers.randomChoice(category.items);
        if (!itemData) return null;
        
        // 创建商品实例
        return new Item(itemData, category.id);
    },
    
    /**
     * 创建随机任务
     * @returns {Task|null} 任务实例
     */
    createRandomTask() {
        // 随机选择任务类型
        const taskTypeChoice = Helpers.randomObjectChoice(TASK_TYPES);
        if (!taskTypeChoice) return null;
        
        const taskType = taskTypeChoice.key;
        let targetInfo = {};
        
        // 根据任务类型生成不同的目标信息
        switch (taskType) {
            case 'RESTOCK':
                // 补货任务：随机选择一个货架
                const shelf = Helpers.randomChoice(this.currentGame.shelves);
                if (shelf) {
                    targetInfo = {
                        shelfId: shelf.id,
                        categoryId: shelf.categoryId,
                        categoryName: shelf.name
                    };
                }
                break;
                
            case 'EXPIRING':
            case 'OUT_OF_STOCK':
                // 临期或缺货任务：随机选择一个商品
                const categoryChoice = Helpers.randomObjectChoice(CATEGORIES);
                if (categoryChoice) {
                    const category = categoryChoice.value;
                    const itemData = Helpers.randomChoice(category.items);
                    if (itemData) {
                        targetInfo = {
                            itemId: itemData.id,
                            itemName: itemData.name,
                            categoryId: category.id,
                            categoryName: category.name
                        };
                    }
                }
                break;
        }
        
        // 创建任务实例
        return new Task(taskType, targetInfo);
    },
    
    /**
     * 保存当前状态到历史
     */
    saveState() {
        // 移除当前索引之后的历史记录
        if (this.historyIndex < this.history.length - 1) {
            this.history = this.history.slice(0, this.historyIndex + 1);
        }
        
        // 保存当前状态的深拷贝
        const stateSnapshot = {
            stats: Helpers.deepClone(this.currentGame.stats),
            shelves: Helpers.deepClone(this.currentGame.shelves),
            pendingItems: Helpers.deepClone(this.currentGame.pendingItems),
            activeTasks: Helpers.deepClone(this.currentGame.activeTasks),
            remainingTime: this.currentGame.remainingTime
        };
        
        this.history.push(stateSnapshot);
        this.historyIndex = this.history.length - 1;
        
        // 限制历史记录长度
        if (this.history.length > 50) {
            this.history.shift();
            this.historyIndex--;
        }
    },
    
    /**
     * 撤销到上一个状态
     * @returns {boolean} 是否成功撤销
     */
    undo() {
        if (this.historyIndex <= 0) return false;
        
        this.historyIndex--;
        const stateSnapshot = this.history[this.historyIndex];
        
        // 恢复状态
        this.currentGame.stats = Helpers.deepClone(stateSnapshot.stats);
        this.currentGame.shelves = Helpers.deepClone(stateSnapshot.shelves);
        this.currentGame.pendingItems = Helpers.deepClone(stateSnapshot.pendingItems);
        this.currentGame.activeTasks = Helpers.deepClone(stateSnapshot.activeTasks);
        this.currentGame.remainingTime = stateSnapshot.remainingTime;
        
        return true;
    },
    
    /**
     * 重做到下一个状态
     * @returns {boolean} 是否成功重做
     */
    redo() {
        if (this.historyIndex >= this.history.length - 1) return false;
        
        this.historyIndex++;
        const stateSnapshot = this.history[this.historyIndex];
        
        // 恢复状态
        this.currentGame.stats = Helpers.deepClone(stateSnapshot.stats);
        this.currentGame.shelves = Helpers.deepClone(stateSnapshot.shelves);
        this.currentGame.pendingItems = Helpers.deepClone(stateSnapshot.pendingItems);
        this.currentGame.activeTasks = Helpers.deepClone(stateSnapshot.activeTasks);
        this.currentGame.remainingTime = stateSnapshot.remainingTime;
        
        return true;
    },
    
    /**
     * 检查游戏是否可以结束
     * @returns {boolean} 是否可以结束
     */
    canEndGame() {
        return this.currentGame.currentState === GAME_STATES.PLAYING;
    },
    
    /**
     * 结束游戏
     */
    endGame() {
        if (!this.canEndGame()) return;
        
        this.currentGame.currentState = GAME_STATES.ENDED;
        
        // 清除所有定时器
        if (this.currentGame.timerInterval) {
            clearInterval(this.currentGame.timerInterval);
            this.currentGame.timerInterval = null;
        }
        if (this.currentGame.itemSpawnInterval) {
            clearInterval(this.currentGame.itemSpawnInterval);
            this.currentGame.itemSpawnInterval = null;
        }
        if (this.currentGame.taskSpawnInterval) {
            clearInterval(this.currentGame.taskSpawnInterval);
            this.currentGame.taskSpawnInterval = null;
        }
    },
    
    /**
     * 暂停游戏
     */
    pauseGame() {
        if (this.currentGame.currentState === GAME_STATES.PLAYING) {
            this.currentGame.currentState = GAME_STATES.PAUSED;
        }
    },
    
    /**
     * 恢复游戏
     */
    resumeGame() {
        if (this.currentGame.currentState === GAME_STATES.PAUSED) {
            this.currentGame.currentState = GAME_STATES.PLAYING;
        }
    },
    
    /**
     * 获取游戏统计数据
     * @returns {Object} 统计数据
     */
    getStats() {
        return {
            score: this.currentGame.stats.score,
            revenue: this.currentGame.stats.revenue,
            satisfaction: this.currentGame.stats.satisfaction,
            correctPlacements: this.currentGame.stats.correctPlacements,
            wrongPlacements: this.currentGame.stats.wrongPlacements,
            tasksCompleted: this.currentGame.stats.tasksCompleted,
            tasksExpired: this.currentGame.stats.tasksExpired,
            remainingTime: this.currentGame.remainingTime
        };
    },
    
    /**
     * 获取货架数据
     * @returns {Array} 货架数组
     */
    getShelves() {
        return this.currentGame.shelves;
    },
    
    /**
     * 获取待上架商品
     * @returns {Array} 商品数组
     */
    getPendingItems() {
        return this.currentGame.pendingItems;
    },
    
    /**
     * 获取活跃任务
     * @returns {Array} 任务数组
     */
    getActiveTasks() {
        return this.currentGame.activeTasks;
    },
    
    /**
     * 检查游戏是否在进行中
     * @returns {boolean} 是否在进行中
     */
    isPlaying() {
        return this.currentGame.currentState === GAME_STATES.PLAYING;
    },
    
    /**
     * 检查游戏是否已结束
     * @returns {boolean} 是否已结束
     */
    isEnded() {
        return this.currentGame.currentState === GAME_STATES.ENDED;
    }
};

// 导出游戏状态管理器
window.GameStateManager = GameStateManager;