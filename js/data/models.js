// 商品类
class Item {
    constructor(itemData, categoryId) {
        this.id = `${itemData.id}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        this.itemId = itemData.id;
        this.name = itemData.name;
        this.icon = itemData.icon;
        this.price = itemData.price;
        this.categoryId = categoryId;
        this.categoryName = CATEGORIES[categoryId.toUpperCase()]?.name || categoryId;
        this.createdAt = Date.now();
        
        // 拖拽相关
        this.isDragging = false;
    }
}

// 货架类
class Shelf {
    constructor(categoryId, capacity = GAME_CONFIG.DEFAULT_SHELF_CAPACITY) {
        const category = CATEGORIES[categoryId.toUpperCase()];
        this.id = `shelf_${categoryId}`;
        this.categoryId = categoryId;
        this.name = category.name;
        this.icon = category.icon;
        this.color = category.color;
        this.capacity = capacity;
        this.items = [];
    }

    get currentCount() {
        return this.items.length;
    }

    get isFull() {
        return this.currentCount >= this.capacity;
    }

    get availableSlots() {
        return this.capacity - this.currentCount;
    }

    canAddItem(item) {
        if (this.isFull) return false;
        return item.categoryId === this.categoryId;
    }

    addItem(item) {
        if (!this.canAddItem(item)) {
            return false;
        }
        this.items.push(item);
        return true;
    }

    removeItem(itemId) {
        const index = this.items.findIndex(item => item.id === itemId);
        if (index !== -1) {
            return this.items.splice(index, 1)[0];
        }
        return null;
    }

    clear() {
        this.items = [];
    }
}

// 任务类
class Task {
    constructor(taskType, targetInfo) {
        this.id = `task_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        this.type = taskType;
        this.typeInfo = TASK_TYPES[taskType.toUpperCase()];
        this.targetInfo = targetInfo;
        this.createdAt = Date.now();
        this.expiresAt = this.createdAt + (this.typeInfo.baseTime * 1000);
        this.isCompleted = false;
        this.isExpired = false;
    }

    get remainingTime() {
        if (this.isExpired || this.isCompleted) return 0;
        const remaining = Math.max(0, this.expiresAt - Date.now());
        return Math.ceil(remaining / 1000);
    }

    get isUrgent() {
        return this.remainingTime > 0 && this.remainingTime <= GAME_CONFIG.TASK_URGENT_THRESHOLD;
    }

    get description() {
        let desc = this.typeInfo.description;
        if (this.targetInfo.categoryName) {
            desc = desc.replace('{category}', this.targetInfo.categoryName);
        }
        if (this.targetInfo.itemName) {
            desc = desc.replace('{item}', this.targetInfo.itemName);
        }
        return desc;
    }

    complete() {
        if (this.isExpired) return false;
        this.isCompleted = true;
        return true;
    }

    expire() {
        if (this.isCompleted) return false;
        this.isExpired = true;
        return true;
    }
}

// 游戏统计类
class GameStats {
    constructor() {
        this.score = GAME_CONFIG.INITIAL_SCORE;
        this.revenue = GAME_CONFIG.INITIAL_REVENUE;
        this.satisfaction = GAME_CONFIG.INITIAL_SATISFACTION;
        this.correctPlacements = 0;
        this.wrongPlacements = 0;
        this.tasksCompleted = 0;
        this.tasksExpired = 0;
        this.itemsSold = 0;
    }

    updateScore(delta) {
        this.score = Math.max(0, this.score + delta);
        return this.score;
    }

    updateRevenue(delta) {
        this.revenue = Math.max(0, this.revenue + delta);
        return this.revenue;
    }

    updateSatisfaction(delta) {
        this.satisfaction = Math.max(0, Math.min(100, this.satisfaction + delta));
        return this.satisfaction;
    }

    recordCorrectPlacement() {
        this.correctPlacements++;
        this.updateScore(GAME_CONFIG.CORRECT_PLACE_SCORE);
        this.updateRevenue(GAME_CONFIG.CORRECT_PLACE_REVENUE);
    }

    recordWrongPlacement() {
        this.wrongPlacements++;
        this.updateScore(GAME_CONFIG.WRONG_PLACE_SCORE);
        this.updateSatisfaction(GAME_CONFIG.WRONG_PLACE_SATISFACTION);
    }

    recordTaskCompleted() {
        this.tasksCompleted++;
        this.updateScore(GAME_CONFIG.TASK_COMPLETE_SCORE);
        this.updateRevenue(GAME_CONFIG.TASK_COMPLETE_REVENUE);
        this.updateSatisfaction(GAME_CONFIG.TASK_COMPLETE_SATISFACTION);
    }

    recordTaskExpired() {
        this.tasksExpired++;
        this.updateScore(GAME_CONFIG.TASK_TIMEOUT_SCORE);
        this.updateSatisfaction(GAME_CONFIG.TASK_TIMEOUT_SATISFACTION);
    }

    reset() {
        this.score = GAME_CONFIG.INITIAL_SCORE;
        this.revenue = GAME_CONFIG.INITIAL_REVENUE;
        this.satisfaction = GAME_CONFIG.INITIAL_SATISFACTION;
        this.correctPlacements = 0;
        this.wrongPlacements = 0;
        this.tasksCompleted = 0;
        this.tasksExpired = 0;
        this.itemsSold = 0;
    }
}

// 游戏状态类
class GameState {
    constructor() {
        this.currentState = GAME_STATES.HOME;
        this.stats = new GameStats();
        this.shelves = [];
        this.pendingItems = [];
        this.activeTasks = [];
        this.remainingTime = GAME_CONFIG.GAME_DURATION;
        this.timerInterval = null;
        this.itemSpawnInterval = null;
        this.taskSpawnInterval = null;
    }

    initShelves() {
        this.shelves = [];
        for (const [key, category] of Object.entries(CATEGORIES)) {
            this.shelves.push(new Shelf(category.id));
        }
    }

    getShelfById(shelfId) {
        return this.shelves.find(shelf => shelf.id === shelfId);
    }

    getShelfByCategory(categoryId) {
        return this.shelves.find(shelf => shelf.categoryId === categoryId);
    }

    addPendingItem(item) {
        if (this.pendingItems.length >= GAME_CONFIG.MAX_ITEMS) {
            return false;
        }
        this.pendingItems.push(item);
        return true;
    }

    removePendingItem(itemId) {
        const index = this.pendingItems.findIndex(item => item.id === itemId);
        if (index !== -1) {
            return this.pendingItems.splice(index, 1)[0];
        }
        return null;
    }

    addTask(task) {
        if (this.activeTasks.length >= GAME_CONFIG.MAX_TASKS) {
            return false;
        }
        this.activeTasks.push(task);
        return true;
    }

    removeTask(taskId) {
        const index = this.activeTasks.findIndex(task => task.id === taskId);
        if (index !== -1) {
            return this.activeTasks.splice(index, 1)[0];
        }
        return null;
    }

    getTaskById(taskId) {
        return this.activeTasks.find(task => task.id === taskId);
    }

    reset() {
        this.currentState = GAME_STATES.HOME;
        this.stats = new GameStats();
        this.shelves = [];
        this.pendingItems = [];
        this.activeTasks = [];
        this.remainingTime = GAME_CONFIG.GAME_DURATION;
        
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
            this.timerInterval = null;
        }
        if (this.itemSpawnInterval) {
            clearInterval(this.itemSpawnInterval);
            this.itemSpawnInterval = null;
        }
        if (this.taskSpawnInterval) {
            clearInterval(this.taskSpawnInterval);
            this.taskSpawnInterval = null;
        }
    }
}

// 导出类
window.Item = Item;
window.Shelf = Shelf;
window.Task = Task;
window.GameStats = GameStats;
window.GameState = GameState;