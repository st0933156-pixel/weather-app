import React, { useState, useEffect, useRef } from 'react';

// 設定 API 金鑰與端點
const API_KEY = 'ff92c2622db85bae90db6291aa3b215e'; // 請記得將這裡替換成你的金鑰
const BASE_URL = 'https://api.openweathermap.org/data/2.5/weather';

export default function App() {
  // 1. 定義 API 串接的三個核心狀態
  const [weatherData, setWeatherData] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  
  // 2. 搜尋狀態管理與 DOM 參考 (預設地區設為永康)
  const [targetCity, setTargetCity] = useState('Yongkang, Tainan');
  const searchInputRef = useRef(null);

  // 3. 封裝呼叫 API 的非同步邏輯
  const fetchWeather = async (cityName) => {
    if (!cityName) return;
    
    setIsLoading(true); // 開啟 Loading 狀態
    setError(null);     // 重置錯誤訊息
    
    try {
      const endpoint = `${BASE_URL}?q=${cityName}&appid=${API_KEY}&units=metric&lang=zh_tw`;
      const response = await fetch(endpoint);
      
      // Fetch 必須手動攔截 HTTP 錯誤
      if (!response.ok) {
        throw new Error(`查詢失敗：找不到「${cityName}」的天氣資料`);
      }
      
      const data = await response.json();
      setWeatherData(data); // 儲存成功取得的資料
    } catch (err) {
      setError(err.message); // 捕捉並設定錯誤狀態
      setWeatherData(null);
    } finally {
      setIsLoading(false); // 無論成功或失敗，皆關閉 Loading
    }
  };

  // 4. 初次掛載時，載入預設城市天氣
  useEffect(() => {
    fetchWeather(targetCity);
  }, []); 

  // 5. 處理表單提交事件
  const handleFormSubmit = (e) => {
    e.preventDefault(); // 阻止表單預設的重整行為
    
    // 透過 useRef 取得輸入值並去除前後空白
    const inputValue = searchInputRef.current.value.trim(); 
    
    if (inputValue) {
      setTargetCity(inputValue);
      fetchWeather(inputValue);
      searchInputRef.current.value = ''; // 查詢後自動清空輸入框
    }
  };

  return (
    <div style={{ maxWidth: '400px', margin: '30px auto', padding: '20px', border: '1px solid #eaeaea', borderRadius: '10px', fontFamily: 'sans-serif' }}>
      <h2 style={{ textAlign: 'center' }}>🌤️ 即時氣象查詢系統</h2>
      
      <form onSubmit={handleFormSubmit} style={{ display: 'flex', gap: '8px', marginBottom: '20px' }}>
        <input 
          ref={searchInputRef} 
          type="text" 
          placeholder="輸入城市 (例如: Taipei)" 
          style={{ flex: 1, padding: '10px', borderRadius: '5px', border: '1px solid #ccc' }}
        />
        <button type="submit" style={{ padding: '10px 16px', borderRadius: '5px', border: 'none', backgroundColor: '#1a73e8', color: 'white', cursor: 'pointer' }}>
          搜尋
        </button>
      </form>

      {/* 根據不同狀態渲染對應的 UI */}
      {isLoading && <p style={{ textAlign: 'center', color: '#666' }}>⏳ 氣象資料同步中...</p>}
      
      {error && <p style={{ color: '#d93025', backgroundColor: '#fce8e6', padding: '10px', borderRadius: '5px' }}>❌ {error}</p>}
      
      {!isLoading && !error && weatherData && (
        <div style={{ backgroundColor: '#f4f8fb', padding: '20px', borderRadius: '8px', lineHeight: '1.6' }}>
          <h3 style={{ margin: '0 0 10px 0' }}>{weatherData.name}, {weatherData.sys.country}</h3>
          <p style={{ margin: 0 }}><strong>🌡️ 溫度：</strong> {weatherData.main.temp} °C</p>
          <p style={{ margin: 0 }}><strong>💧 濕度：</strong> {weatherData.main.humidity} %</p>
          <p style={{ margin: 0 }}><strong>☁️ 狀況：</strong> {weatherData.weather[0].description}</p>
        </div>
      )}
    </div>
  );
}