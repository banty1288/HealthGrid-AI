import numpy as np
from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_squared_error

class FederatedSimulator:
    def __init__(self, num_nodes=5):
        self.num_nodes = num_nodes
        self.nodes_data = []
        self._generate_synthetic_data()
        
    def _generate_synthetic_data(self):
        np.random.seed(42)
        for i in range(self.num_nodes):
            # Generate synthetic features: [day_of_week, patient_count, prev_consumption]
            X = np.random.rand(100, 3) * 10
            # True weights slightly different for each node
            true_w = np.array([0.5, 1.2, 0.8]) + np.random.normal(0, 0.1, 3)
            y = np.dot(X, true_w) + np.random.normal(0, 0.5, 100)
            
            # Split train/test
            self.nodes_data.append({
                'X_train': X[:80], 'y_train': y[:80],
                'X_test': X[80:], 'y_test': y[80:]
            })
            
    def init_global_model(self):
        return np.zeros(3)
        
    def local_train(self, node_idx, global_params):
        data = self.nodes_data[node_idx]
        
        # We simulate training by using LinearRegression, initialized conceptually with global_params 
        # (Though sklearn's LinearRegression doesn't take warm_start, we just fit and blend or just fit)
        # For true federated, we'd do SGD. We'll approximate by fitting and returning params.
        model = LinearRegression(fit_intercept=False)
        model.fit(data['X_train'], data['y_train'])
        
        # Test local model
        preds = model.predict(data['X_test'])
        loss = mean_squared_error(data['y_test'], preds)
        
        return model.coef_, loss
        
    def fed_avg(self, list_of_params):
        return np.mean(list_of_params, axis=0)
        
    def test_global_model(self, global_params, node_idx):
        data = self.nodes_data[node_idx]
        preds = np.dot(data['X_test'], global_params)
        return mean_squared_error(data['y_test'], preds)
        
    def run_simulation(self, num_rounds=5):
        global_params = self.init_global_model()
        
        results = {
            'rounds': [],
            'final_metrics': {}
        }
        
        for r in range(num_rounds):
            round_params = []
            local_losses = []
            
            for i in range(self.num_nodes):
                params, loss = self.local_train(i, global_params)
                round_params.append(params)
                local_losses.append(loss)
                
            global_params = self.fed_avg(round_params)
            
            global_losses = []
            for i in range(self.num_nodes):
                global_losses.append(self.test_global_model(global_params, i))
                
            results['rounds'].append({
                'round': r + 1,
                'avg_local_loss': float(np.mean(local_losses)),
                'avg_global_loss': float(np.mean(global_losses)),
                'improvement': float(np.mean(local_losses) - np.mean(global_losses))
            })
            
        results['final_metrics'] = results['rounds'][-1]
        return results
