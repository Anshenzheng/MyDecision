import React, { useState, useEffect, useRef, useCallback } from 'react';
import axios from 'axios';
import Wheel from '../components/Wheel';
import { useAuth } from '../contexts/AuthContext';
import confetti from 'canvas-confetti';

const API_BASE_URL = 'http://localhost:5000/api';

function HomePage() {
  const [options, setOptions] = useState(['火锅', '烧烤', '炒菜', '日料', '韩餐', '西餐']);
  const [newOption, setNewOption] = useState('');
  const [isSpinning, setIsSpinning] = useState(false);
  const [result, setResult] = useState(null);
  const [targetRotation, setTargetRotation] = useState(0);
  const [presetTemplates, setPresetTemplates] = useState([]);
  const [userTemplates, setUserTemplates] = useState([]);
  const [templateName, setTemplateName] = useState('');
  const [currentTemplateName, setCurrentTemplateName] = useState('自定义');
  const { user } = useAuth();
  
  const pendingResultRef = useRef(null);
  const pendingTemplateNameRef = useRef(null);

  useEffect(() => {
    fetchTemplates();
  }, []);

  const fetchTemplates = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/templates`);
      setPresetTemplates(response.data.preset || []);
      setUserTemplates(response.data.user || []);
    } catch (error) {
      console.error('获取模板失败:', error);
    }
  };

  const addOption = () => {
    const trimmed = newOption.trim();
    if (trimmed && !options.includes(trimmed)) {
      setOptions([...options, trimmed]);
      setNewOption('');
    }
  };

  const removeOption = (index) => {
    if (options.length > 2) {
      setOptions(options.filter((_, i) => i !== index));
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      addOption();
    }
  };

  const selectTemplate = (template) => {
    setOptions([...template.options]);
    setCurrentTemplateName(template.name);
    setResult(null);
  };

  const calculateTargetRotation = useCallback((winningOption) => {
    const index = options.indexOf(winningOption);
    const segmentAngle = 360 / options.length;
    const targetAngle = index * segmentAngle + segmentAngle / 2;
    const pointerAngle = 270;
    
    let rotation = pointerAngle - targetAngle;
    if (rotation < 0) rotation += 360;
    
    return rotation;
  }, [options]);

  const saveHistory = async (resultValue, templateNameToSave) => {
    try {
      await axios.post(`${API_BASE_URL}/history`, {
        template_name: templateNameToSave,
        options: options,
        result: resultValue
      });
    } catch (error) {
      console.error('保存历史失败:', error);
    }
  };

  const handleSpin = async () => {
    if (isSpinning || options.length < 2) return;
    
    setIsSpinning(true);
    setResult(null);
    
    try {
      const response = await axios.post(`${API_BASE_URL}/spin`, { options });
      const spinResult = response.data.result;
      
      const rotation = calculateTargetRotation(spinResult);
      
      pendingResultRef.current = spinResult;
      pendingTemplateNameRef.current = currentTemplateName;
      
      setTargetRotation(rotation);
      
    } catch (error) {
      console.error('抽奖失败:', error);
      const randomResult = options[Math.floor(Math.random() * options.length)];
      const rotation = calculateTargetRotation(randomResult);
      
      pendingResultRef.current = randomResult;
      pendingTemplateNameRef.current = currentTemplateName;
      
      setTargetRotation(rotation);
    }
  };

  const handleSpinComplete = () => {
    const finalResult = pendingResultRef.current;
    const templateNameToSave = pendingTemplateNameRef.current || '自定义';
    
    setResult(finalResult);
    setIsSpinning(false);
    setCurrentTemplateName('自定义');
    
    pendingResultRef.current = null;
    pendingTemplateNameRef.current = null;
    
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#7c3aed', '#a78bfa', '#ec4899', '#f472b6']
    });
    
    if (user) {
      saveHistory(finalResult, templateNameToSave);
    }
  };

  const handleReSpin = () => {
    setResult(null);
    handleSpin();
  };

  const saveTemplate = async () => {
    if (!user) {
      alert('请先登录后再保存模板');
      return;
    }
    
    const trimmedName = templateName.trim();
    if (!trimmedName) {
      alert('请输入模板名称');
      return;
    }
    
    if (options.length < 2) {
      alert('至少需要2个选项');
      return;
    }
    
    try {
      await axios.post(`${API_BASE_URL}/templates`, {
        name: trimmedName,
        options: options
      });
      setTemplateName('');
      fetchTemplates();
      alert('模板保存成功！');
    } catch (error) {
      console.error('保存模板失败:', error);
      alert('保存失败，请重试');
    }
  };

  return (
    <div className="animate-bounce-in">
      <div className="card">
        <h2 className="card-title">
          🎯 决策助手
        </h2>
        
        <div className="wheel-container">
          {options.length >= 2 && (
            <Wheel
              options={options}
              isSpinning={isSpinning}
              targetRotation={targetRotation}
              onSpinComplete={handleSpinComplete}
            />
          )}
          
          {result && (
            <div className="result-display animate-bounce-in">
              <div className="result-label">🎉 结果是</div>
              <div className="result-text">{result}</div>
              <button 
                className="btn-primary"
                onClick={handleReSpin}
                disabled={isSpinning}
              >
                🔄 再抽一次
              </button>
            </div>
          )}
          
          {!result && (
            <button
              className={`btn-primary ${isSpinning ? 'spinning' : ''}`}
              onClick={handleSpin}
              disabled={isSpinning || options.length < 2}
              style={{ minWidth: '200px' }}
            >
              {isSpinning ? '🎰 转动中...' : '🎲 开始决定'}
            </button>
          )}
        </div>
      </div>

      <div className="card">
        <h2 className="card-title">
          📝 选项列表 ({options.length}个)
        </h2>
        
        <div className="options-container">
          <div className="options-list">
            {options.map((option, index) => (
              <div key={index} className="option-tag">
                <span>{option}</span>
                {options.length > 2 && (
                  <span 
                    className="option-remove"
                    onClick={() => removeOption(index)}
                    title="删除"
                  >
                    ✕
                  </span>
                )}
              </div>
            ))}
          </div>
          
          <div className="add-option-form">
            <input
              type="text"
              className="input-field"
              value={newOption}
              onChange={(e) => setNewOption(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="输入新选项，按回车添加"
            />
            <button 
              className="btn-secondary"
              onClick={addOption}
            >
              ➕ 添加
            </button>
          </div>
        </div>
      </div>

      {presetTemplates.length > 0 && (
        <div className="card">
          <h2 className="card-title">
            🎁 预设模板
          </h2>
          <div className="templates-grid">
            {presetTemplates.map((template) => (
              <div
                key={template.id}
                className="template-card"
                onClick={() => selectTemplate(template)}
              >
                <div className="template-name">{template.name}</div>
                <div className="template-options">
                  {template.options.slice(0, 4).join('、')}
                  {template.options.length > 4 && '...'}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {user && userTemplates.length > 0 && (
        <div className="card">
          <h2 className="card-title">
            📁 我的模板
          </h2>
          <div className="templates-grid">
            {userTemplates.map((template) => (
              <div
                key={template.id}
                className="template-card"
                onClick={() => selectTemplate(template)}
              >
                <div className="template-name">{template.name}</div>
                <div className="template-options">
                  {template.options.slice(0, 4).join('、')}
                  {template.options.length > 4 && '...'}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="card">
        <div className="save-template-section">
          <h2 className="card-title" style={{ fontSize: '20px', marginBottom: '16px' }}>
            💾 保存为模板
          </h2>
          <div className="save-template-form">
            <div className="form-group">
              <label className="form-label">模板名称</label>
              <input
                type="text"
                className="input-field"
                value={templateName}
                onChange={(e) => setTemplateName(e.target.value)}
                placeholder={user ? '例如：周末聚餐选择' : '登录后可保存模板'}
                disabled={!user}
              />
            </div>
            <button 
              className="btn-secondary"
              onClick={saveTemplate}
              disabled={!user || !templateName.trim()}
            >
              保存模板
            </button>
          </div>
          {!user && (
            <p style={{ 
              marginTop: '12px', 
              color: '#9ca3af', 
              fontSize: '14px' 
            }}>
              💡 登录后可保存自定义模板，下次直接使用
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export default HomePage;
