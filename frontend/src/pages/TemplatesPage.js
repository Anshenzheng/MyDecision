import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';

const API_BASE_URL = 'http://localhost:5000/api';

function TemplatesPage() {
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    fetchTemplates();
  }, []);

  const fetchTemplates = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/templates`);
      setTemplates(response.data.user || []);
    } catch (error) {
      console.error('获取模板失败:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id, e) => {
    e.stopPropagation();
    if (window.confirm('确定要删除这个模板吗？')) {
      try {
        await axios.delete(`${API_BASE_URL}/templates/${id}`);
        fetchTemplates();
      } catch (error) {
        console.error('删除模板失败:', error);
        alert('删除失败');
      }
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
        📁 我的模板</h2>
      
      {templates.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">📂</div>
          <div className="empty-state-text">暂无自定义模板</div>
          <div className="empty-state-subtext">在首页保存常用选项为模板，下次可直接使用</div>
        </div>
      ) : (
        <div className="templates-grid">
          {templates.map((template) => (
            <div 
              key={template.id} 
              className="template-card"
              style={{ position: 'relative' }}
            >
              <div className="template-name">{template.name}</div>
              <div className="template-options">{template.options.join('、')}</div>
              <button
                onClick={(e) => handleDelete(template.id, e)}
                style={{
                  position: 'absolute',
                  top: '8px',
                  right: '8px',
                  background: 'none',
                  border: 'none',
                  fontSize: '18px',
                  cursor: 'pointer',
                  color: '#9ca3af',
                  padding: '0',
                  width: '24px',
                  height: '24px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
    </div>
  );
}

export default TemplatesPage;
