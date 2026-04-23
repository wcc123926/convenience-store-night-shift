// UI事件处理器
const GameUI = {
    /**
     * 初始化UI事件
     */
    init() {
        this.bindPageEvents();
        this.bindGameEvents();
    },
    
    /**
     * 绑定页面切换事件
     */
    bindPageEvents() {
        // 开始游戏按钮
        const startGameBtn = document.getElementById('start-game-btn');
        if (startGameBtn) {
            startGameBtn.addEventListener('click', () => {
                this.startGame();
            });
        }
        
        // 提前结束按钮
        const endGameBtn = document.getElementById('end-game-btn');
        if (endGameBtn) {
            endGameBtn.addEventListener('click', () => {
                this.showEndGameConfirmation();
            });
        }
        
        // 重新开始按钮
        const restartGameBtn = document.getElementById('restart-game-btn');
        if (restartGameBtn) {
            restartGameBtn.addEventListener('click', () => {
                this.restartGame();
            });
        }
        
        // 返回首页按钮
        const homeBtn = document.getElementById('home-btn');
        if (homeBtn) {
            homeBtn.addEventListener('click', () => {
                this.showHomePage();
            });
        }
    },
    
    /**
     * 绑定游戏相关事件
     */
    bindGameEvents() {
        // 键盘事件
        document.addEventListener('keydown', this.handleKeyDown.bind(this));
    },
    
    /**
     * 处理键盘事件
     * @param {KeyboardEvent} event - 键盘事件
     */
    handleKeyDown(event) {
        switch (event.key) {
            case 'Escape':
                // ESC键：显示结束确认
                if (GameStateManager.isPlaying()) {
                    this.showEndGameConfirmation();
                }
                break;
                
            case 'z':
            case 'Z':
                // Ctrl+Z 撤销
                if (event.ctrlKey || event.metaKey) {
                    if (GameStateManager.undo()) {
                        GameRenderer.renderGame();
                        Helpers.showNotification('已撤销', 'info');
                    }
                }
                break;
                
            case 'y':
            case 'Y':
                // Ctrl+Y 重做
                if (event.ctrlKey || event.metaKey) {
                    if (GameStateManager.redo()) {
                        GameRenderer.renderGame();
                        Helpers.showNotification('已重做', 'info');
                    }
                }
                break;
        }
    },
    
    /**
     * 开始游戏
     */
    startGame() {
        // 隐藏首页，显示游戏页
        this.switchPage('game-page');
        
        // 初始化游戏状态管理器
        GameStateManager.init();
        
        // 初始化拖拽管理器
        DragManager.init();
        
        // 启动游戏逻辑
        GameLogic.startGame();
    },
    
    /**
     * 重新开始游戏
     */
    restartGame() {
        // 重置游戏状态
        GameStateManager.init();
        
        // 切换到游戏页
        this.switchPage('game-page');
        
        // 启动游戏逻辑
        GameLogic.startGame();
    },
    
    /**
     * 显示结束游戏确认
     */
    showEndGameConfirmation() {
        // 创建确认对话框
        const overlay = Helpers.createElement('div', {
            id: 'confirmation-overlay',
            style: {
                position: 'fixed',
                top: '0',
                left: '0',
                right: '0',
                bottom: '0',
                backgroundColor: 'rgba(0, 0, 0, 0.7)',
                zIndex: '10000',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                opacity: '0',
                transition: 'opacity 0.3s ease'
            }
        });
        
        const dialog = Helpers.createElement('div', {
            style: {
                background: 'linear-gradient(145deg, rgba(30, 30, 50, 0.95), rgba(40, 40, 70, 0.98))',
                borderRadius: '20px',
                padding: '40px',
                textAlign: 'center',
                maxWidth: '400px',
                border: '2px solid rgba(255, 255, 255, 0.1)',
                transform: 'scale(0.9)',
                transition: 'transform 0.3s ease'
            },
            innerHTML: `
                <h2 style="margin-bottom: 20px; color: #feca57;">确认结束夜班？</h2>
                <p style="margin-bottom: 30px; color: #d0d0d0; line-height: 1.6;">
                    提前结束将无法继续当前夜班，<br>
                    确定要结束吗？
                </p>
                <div style="display: flex; gap: 15px; justify-content: center;">
                    <button id="confirm-end-btn" style="
                        background: linear-gradient(45deg, #e94560, #ff6b6b);
                        color: white;
                        border: none;
                        padding: 12px 30px;
                        font-size: 1rem;
                        font-weight: bold;
                        border-radius: 25px;
                        cursor: pointer;
                        transition: all 0.3s ease;
                    ">确认结束</button>
                    <button id="cancel-end-btn" style="
                        background: rgba(255, 255, 255, 0.1);
                        color: #e0e0e0;
                        border: 2px solid rgba(255, 255, 255, 0.2);
                        padding: 12px 30px;
                        font-size: 1rem;
                        font-weight: bold;
                        border-radius: 25px;
                        cursor: pointer;
                        transition: all 0.3s ease;
                    ">继续工作</button>
                </div>
            `
        });
        
        overlay.appendChild(dialog);
        document.body.appendChild(overlay);
        
        // 显示动画
        requestAnimationFrame(() => {
            overlay.style.opacity = '1';
            dialog.style.transform = 'scale(1)';
        });
        
        // 绑定按钮事件
        const confirmBtn = dialog.querySelector('#confirm-end-btn');
        const cancelBtn = dialog.querySelector('#cancel-end-btn');
        
        confirmBtn.addEventListener('click', () => {
            this.closeConfirmationDialog(overlay);
            this.endGame();
        });
        
        cancelBtn.addEventListener('click', () => {
            this.closeConfirmationDialog(overlay);
        });
        
        // 点击遮罩层关闭
        overlay.addEventListener('click', (event) => {
            if (event.target === overlay) {
                this.closeConfirmationDialog(overlay);
            }
        });
        
        // ESC键关闭
        const handleEsc = (event) => {
            if (event.key === 'Escape') {
                this.closeConfirmationDialog(overlay);
                document.removeEventListener('keydown', handleEsc);
            }
        };
        document.addEventListener('keydown', handleEsc);
    },
    
    /**
     * 关闭确认对话框
     * @param {HTMLElement} overlay - 遮罩层元素
     */
    closeConfirmationDialog(overlay) {
        const dialog = overlay.querySelector('div');
        if (dialog) {
            dialog.style.transform = 'scale(0.9)';
        }
        overlay.style.opacity = '0';
        
        setTimeout(() => {
            if (overlay.parentNode) {
                overlay.parentNode.removeChild(overlay);
            }
        }, 300);
    },
    
    /**
     * 结束游戏
     */
    endGame() {
        GameLogic.endGame();
    },
    
    /**
     * 切换页面
     * @param {string} targetPageId - 目标页面ID
     */
    switchPage(targetPageId) {
        // 隐藏所有页面
        const allPages = document.querySelectorAll('.page');
        allPages.forEach(page => {
            page.classList.remove('active');
            page.classList.add('hidden');
        });
        
        // 显示目标页面
        const targetPage = document.getElementById(targetPageId);
        if (targetPage) {
            targetPage.classList.remove('hidden');
            setTimeout(() => {
                targetPage.classList.add('active');
            }, 10);
        }
    },
    
    /**
     * 显示首页
     */
    showHomePage() {
        // 重置游戏状态
        GameStateManager.init();
        
        // 切换到首页
        this.switchPage('home-page');
    },
    
    /**
     * 显示结算页
     */
    showResultPage() {
        // 渲染结算页数据
        GameRenderer.renderResultPage();
        
        // 切换到结算页
        this.switchPage('result-page');
    },
    
    /**
     * 显示临时通知
     * @param {string} message - 消息内容
     * @param {string} type - 消息类型
     */
    showNotification(message, type = 'info') {
        Helpers.showNotification(message, type);
    },
    
    /**
     * 更新游戏UI
     */
    updateGameUI() {
        GameRenderer.updateStats();
        GameRenderer.updateTimer();
        GameRenderer.updateTasksCount();
    }
};

// 导出UI事件处理器
window.GameUI = GameUI;