class TransactionDB {
    constructor() {
        this.dbName = 'BankTransactionsDB';
        this.storeName = 'transactions';
        this.init();
    }

    async init() {
        return new Promise((resolve, reject) => {
            // First, try to get the current version
            const request = indexedDB.open(this.dbName);
            
            request.onsuccess = () => {
                const currentVersion = request.result.version;
                request.result.close();
                
                // Now open with the current version or version 1 if it's a new database
                const finalRequest = indexedDB.open(this.dbName, currentVersion || 1);

                finalRequest.onerror = () => reject(finalRequest.error);
                finalRequest.onsuccess = () => {
                    this.db = finalRequest.result;
                    resolve();
                };

                finalRequest.onupgradeneeded = (event) => {
                    const db = event.target.result;
                    if (!db.objectStoreNames.contains(this.storeName)) {
                        const store = db.createObjectStore(this.storeName, { 
                            keyPath: 'id', 
                            autoIncrement: true 
                        });
                        store.createIndex('date', 'date');
                    }
                };
            };

            request.onerror = () => reject(request.error);
        });
    }

    async addTransaction(transaction) {
        return new Promise((resolve, reject) => {
            const tx = this.db.transaction(this.storeName, 'readwrite');
            const store = tx.objectStore(this.storeName);
            const request = store.add(transaction);

            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }

    async getAllTransactions() {
        return new Promise((resolve, reject) => {
            const tx = this.db.transaction(this.storeName, 'readonly');
            const store = tx.objectStore(this.storeName);
            const index = store.index('date');
            const request = index.getAll();

            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }
} 