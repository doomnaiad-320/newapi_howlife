import React, { useEffect, useContext } from 'react';
import { useLocation } from 'react-router-dom';
import { StatusContext } from '../../context/Status';
import { useTranslation } from 'react-i18next';

const SEOHead = () => {
  const { i18n } = useTranslation();
  const location = useLocation();
  const [statusState] = useContext(StatusContext);
  const serverAddress = statusState?.status?.server_address || window.location.origin;
  const siteName = statusState?.status?.system_name || 'New API';
  
  // 根据路径生成页面信息
  const getPageInfo = () => {
    const path = location.pathname;
    const isEnglish = i18n.language === 'en';
    
    const pages = {
      '/': {
        title: isEnglish ? 
          'Enterprise AI Integration Platform - Unified Access to 30+ AI Models' : 
          '企业级AI集成平台 - 统一接入30+主流AI模型',
        description: isEnglish ?
          'Professional AI API gateway providing unified access to OpenAI GPT-4, Claude, Gemini, and 30+ leading AI models. Enterprise-grade security, real-time analytics, and global scale deployment.' :
          '专业的AI API网关，统一接入OpenAI GPT-4、Claude、Gemini等30+主流AI模型。企业级安全保障、实时分析监控、全球规模部署。',
        keywords: isEnglish ?
          'AI API, OpenAI API, Claude API, GPT-4, AI Gateway, Enterprise AI, AI Integration, Machine Learning API, Artificial Intelligence' :
          'AI接口,OpenAI接口,Claude接口,GPT-4,AI网关,企业AI,AI集成,机器学习接口,人工智能',
        type: 'website'
      },
      '/pricing': {
        title: isEnglish ? 
          'AI Model Pricing - Transparent and Competitive Rates' : 
          'AI模型定价 - 透明优惠的价格方案',
        description: isEnglish ?
          'Compare pricing for all AI models including GPT-4, Claude, Gemini, and more. Transparent pricing with no hidden fees. Enterprise discounts available.' :
          '比较所有AI模型价格，包括GPT-4、Claude、Gemini等。透明定价，无隐藏费用，提供企业折扣。',
        keywords: isEnglish ?
          'AI pricing, GPT-4 price, Claude pricing, OpenAI cost, AI model rates, enterprise AI pricing' :
          'AI定价,GPT-4价格,Claude价格,OpenAI费用,AI模型价格,企业AI定价',
        type: 'website'
      },
      '/console': {
        title: isEnglish ? 
          'API Console - Manage Your AI Integration' : 
          'API控制台 - 管理您的AI集成',
        description: isEnglish ?
          'Manage your AI API keys, monitor usage, and configure settings in our comprehensive dashboard.' :
          '在我们的综合仪表板中管理您的AI API密钥、监控使用情况并配置设置。',
        keywords: isEnglish ?
          'API console, API dashboard, AI management, API keys, usage monitoring' :
          'API控制台,API仪表板,AI管理,API密钥,使用监控',
        type: 'webapp'
      },
      '/playground': {
        title: isEnglish ? 
          'AI Playground - Test and Experiment with AI Models' : 
          'AI游乐场 - 测试和体验AI模型',
        description: isEnglish ?
          'Interactive playground to test and experiment with various AI models. Try GPT-4, Claude, Gemini and more in real-time.' :
          '交互式游乐场，测试和体验各种AI模型。实时试用GPT-4、Claude、Gemini等。',
        keywords: isEnglish ?
          'AI playground, AI testing, model comparison, GPT-4 demo, Claude demo' :
          'AI游乐场,AI测试,模型比较,GPT-4演示,Claude演示',
        type: 'webapp'
      }
    };
    
    return pages[path] || pages['/'];
  };

  const pageInfo = getPageInfo();
  const currentUrl = `${serverAddress}${location.pathname}`;

  useEffect(() => {
    // 设置页面标题
    document.title = `${pageInfo.title} | ${siteName}`;
    
    // 清除现有的meta标签
    const existingMetas = document.querySelectorAll('meta[data-seo="true"]');
    existingMetas.forEach(meta => meta.remove());
    
    // 基础SEO meta标签
    const metaTags = [
      { name: 'description', content: pageInfo.description },
      { name: 'keywords', content: pageInfo.keywords },
      { name: 'author', content: siteName },
      { name: 'robots', content: 'index, follow' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1.0' },
      { httpEquiv: 'Content-Type', content: 'text/html; charset=utf-8' },
      
      // Open Graph标签
      { property: 'og:title', content: pageInfo.title },
      { property: 'og:description', content: pageInfo.description },
      { property: 'og:type', content: pageInfo.type },
      { property: 'og:url', content: currentUrl },
      { property: 'og:site_name', content: siteName },
      { property: 'og:locale', content: i18n.language === 'en' ? 'en_US' : 'zh_CN' },
      
      // Twitter Card标签
      { name: 'twitter:card', content: 'summary_large_image' },
      { name: 'twitter:title', content: pageInfo.title },
      { name: 'twitter:description', content: pageInfo.description },
      
      // 技术相关标签
      { name: 'application-name', content: siteName },
      { name: 'msapplication-TileColor', content: '#6366f1' },
      { name: 'theme-color', content: '#6366f1' },
      
      // 搜索引擎优化
      { name: 'googlebot', content: 'index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1' },
      { name: 'bingbot', content: 'index, follow' },
    ];
    
    // 添加结构化数据
    const structuredData = {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      "name": siteName,
      "description": pageInfo.description,
      "url": serverAddress,
      "applicationCategory": "DeveloperApplication",
      "operatingSystem": "Web",
      "offers": {
        "@type": "Offer",
        "price": "0",
        "priceCurrency": "USD",
        "description": i18n.language === 'en' ? "Free tier available" : "提供免费套餐"
      },
      "provider": {
        "@type": "Organization",
        "name": siteName,
        "url": serverAddress
      },
      "featureList": [
        i18n.language === 'en' ? "30+ AI Models" : "30+AI模型",
        i18n.language === 'en' ? "Enterprise Security" : "企业级安全",
        i18n.language === 'en' ? "Real-time Analytics" : "实时分析",
        i18n.language === 'en' ? "Global Scale" : "全球规模"
      ]
    };
    
    // 如果是定价页面，添加定价相关的结构化数据
    if (location.pathname === '/pricing') {
      structuredData["@type"] = "Product";
      structuredData.offers = {
        "@type": "AggregateOffer",
        "priceCurrency": "USD",
        "lowPrice": "0",
        "highPrice": "1000",
        "offerCount": "10+"
      };
    }
    
    // 创建并添加meta标签
    metaTags.forEach(tag => {
      const meta = document.createElement('meta');
      meta.setAttribute('data-seo', 'true');
      
      if (tag.name) meta.setAttribute('name', tag.name);
      if (tag.property) meta.setAttribute('property', tag.property);
      if (tag.httpEquiv) meta.setAttribute('http-equiv', tag.httpEquiv);
      if (tag.content) meta.setAttribute('content', tag.content);
      
      document.head.appendChild(meta);
    });
    
    // 添加结构化数据
    let structuredDataScript = document.querySelector('script[type="application/ld+json"][data-seo="true"]');
    if (structuredDataScript) {
      structuredDataScript.remove();
    }
    
    structuredDataScript = document.createElement('script');
    structuredDataScript.type = 'application/ld+json';
    structuredDataScript.setAttribute('data-seo', 'true');
    structuredDataScript.textContent = JSON.stringify(structuredData);
    document.head.appendChild(structuredDataScript);
    
    // 添加canonical链接
    let canonicalLink = document.querySelector('link[rel="canonical"][data-seo="true"]');
    if (canonicalLink) {
      canonicalLink.remove();
    }
    
    canonicalLink = document.createElement('link');
    canonicalLink.rel = 'canonical';
    canonicalLink.href = currentUrl;
    canonicalLink.setAttribute('data-seo', 'true');
    document.head.appendChild(canonicalLink);
    
  }, [location.pathname, i18n.language, pageInfo.title, pageInfo.description, pageInfo.keywords, currentUrl, siteName]);

  return null; // 这个组件不渲染任何内容
};

export default SEOHead;
