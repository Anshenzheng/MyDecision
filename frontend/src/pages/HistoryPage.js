import React, { useState, useEffect } from 'react';
import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

function HistoryPage() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/history`);
      setHistory(response.data);
    } catch (error) {
      console.error('获取历史记录失败:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        minHeight: '50vh',
        color: '#7c3aed'
      }}>
        加载中...
      </div>
    );
  }

  return (
    <div className="animate-bounce-in">
      <div className="card">
      <h2 className="card-title">
        📋 历史记录</h2>
      
      {history.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">📝</div>
          <div className="empty-state-text">暂无历史记录</div>
          <div className="empty-state-subtext">开始使用决策助手，记录将保存在这里</div>
        </div>
      ) : (
        <div className="history-list">
          {history.map((item) => (
            <div key={item.id} className="history-item">
              <div className="history-info">
                <div className="history-template">{item.template_name}</div>
                <div className="history-options">选项: {item.options.join('、')}</div>
              </div>
              <div className="history-result">
                <span className="history-result-label">结果:</span>
                <span className="history-result-value">{item.result}</span>
              </div>
              <div className="history-time">{item.created_at}</div>
            </div>
          ))}
        </div>
      )}
    </div>
    </div>
  );
}

export default HistoryPage;
