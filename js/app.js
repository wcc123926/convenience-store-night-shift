// 主应用入口
(function() {
    'use strict';
    
    // 等待DOM加载完成
    document.addEventListener('DOMContentLoaded', function() {
        console.log('便利店夜班理货员游戏初始化中...');
        
        // 初始化游戏状态管理器
        GameStateManager.init();
        
        // 初始化拖拽管理器
        DragManager.init();
        
        // 初始化UI事件
        GameUI.init();
        
        console.log('游戏初始化完成！点击"开始夜班"按钮开始游戏。');
        
        // 显示首页
        GameUI.switchPage('home-page');
        
        // 启动任务实时更新（每秒更新一次任务倒计时显示）
        setInterval(function() {
            if (GameStateManager.isPlaying()) {
                // 更新任务列表显示（包括倒计时）
                GameRenderer.renderTasks();
            }
        }, 1000);
    });
    
    // 页面可见性变化处理（当用户切换标签页时暂停游戏）
    document.addEventListener('visibilitychange', function() {
        if (document.hidden) {
            // 页面不可见时
            if (GameStateManager.isPlaying()) {
                GameStateManager.pauseGame();
                console.log('游戏已暂停（页面不可见）');
            }
        } else {
            // 页面可见时
            if (GameStateManager.currentGame?.currentState === GAME_STATES.PAUSED) {
                GameStateManager.resumeGame();
                console.log('游戏已恢复（页面可见）');
            }
        }
    });
    
    // 防止页面意外关闭（当游戏进行中时）
    window.addEventListener('beforeunload', function(e) {
        if (GameStateManager.isPlaying()) {
            // 取消事件
            e.preventDefault();
            // Chrome需要设置returnValue
            e.returnValue = '';
            return '您确定要离开吗？当前夜班将被结束。';
        }
    });
    
    // 全局错误处理
    window.addEventListener('error', function(e) {
        console.error('游戏发生错误:', e.error);
        Helpers.showNotification('游戏发生错误，请刷新页面重试', 'error');
    });
    
    // 未处理的Promise拒绝
    window.addEventListener('unhandledrejection', function(e) {
        console.error('未处理的Promise拒绝:', e.reason);
        Helpers.showNotification('游戏发生错误，请刷新页面重试', 'error');
    });
    
    // 暴露一些调试方法（仅在开发环境使用）
    window.GameDebug = {
        /**
         * 获取当前游戏状态
         */
        getGameState: function() {
            return GameStateManager.currentGame;
        },
        
        /**
         * 获取游戏统计
         */
        getStats: function() {
            return GameStateManager.getStats();
        },
        
        /**
         * 添加分数（调试用）
         */
        addScore: function(amount) {
            GameStateManager.currentGame.stats.updateScore(amount);
            GameRenderer.updateStats();
            console.log(`添加分数: ${amount}`);
        },
        
        /**
         * 生成新商品（调试用）
         */
        spawnItem: function() {
            GameLogic.spawnNewItem();
        },
        
        /**
         * 生成新任务（调试用）
         */
        spawnTask: function() {
            GameLogic.spawnNewTask();
        },
        
        /**
         * 立即结束游戏（调试用）
         */
        endGame: function() {
            GameLogic.endGame();
        },
        
        /**
         * 重置游戏（调试用）
         */
        resetGame: function() {
            GameStateManager.init();
            GameUI.showHomePage();
            console.log('游戏已重置');
        }
    };
    
    console.log('========================================');
    console.log('便利店夜班理货员游戏已加载完成！');
    console.log('========================================');
    console.log('调试命令:');
    console.log('  GameDebug.getGameState() - 获取游戏状态');
    console.log('  GameDebug.getStats() - 获取游戏统计');
    console.log('  GameDebug.addScore(100) - 添加分数');
    console.log('  GameDebug.spawnItem() - 生成新商品');
    console.log('  GameDebug.spawnTask() - 生成新任务');
    console.log('  GameDebug.endGame() - 结束游戏');
    console.log('  GameDebug.resetGame() - 重置游戏');
    console.log('========================================');
    
})();