import React, { useContext, useEffect, useState } from 'react';
import { Button, Typography, Tag, Input, ScrollList, ScrollItem } from '@douyinfe/semi-ui';
import { API, showError, copy, showSuccess } from '../../helpers';
import { useIsMobile } from '../../hooks/useIsMobile.js';
import { API_ENDPOINTS } from '../../constants/common.constant';
import { StatusContext } from '../../context/Status';
import { marked } from 'marked';
import { useTranslation } from 'react-i18next';
import { IconGithubLogo, IconPlay, IconFile, IconCopy } from '@douyinfe/semi-icons';
import { Link } from 'react-router-dom';
import NoticeModal from '../../components/layout/NoticeModal';
import { Moonshot, OpenAI, XAI, Zhipu, Volcengine, Cohere, Claude, Gemini, Suno, Minimax, Wenxin, Spark, Qingyan, DeepSeek, Qwen, Midjourney, Grok, AzureAI, Hunyuan, Xinference } from '@lobehub/icons';

const { Text } = Typography;

const Home = () => {
  const { t, i18n } = useTranslation();
  const [statusState] = useContext(StatusContext);
  const [homePageContentLoaded, setHomePageContentLoaded] = useState(false);
  const [homePageContent, setHomePageContent] = useState('');
  const [noticeVisible, setNoticeVisible] = useState(false);
  const isMobile = useIsMobile();
  const isDemoSiteMode = statusState?.status?.demo_site_enabled || false;
  const docsLink = statusState?.status?.docs_link || '';
  const serverAddress = statusState?.status?.server_address || window.location.origin;
  const endpointItems = API_ENDPOINTS.map((e) => ({ value: e }));
  const [endpointIndex, setEndpointIndex] = useState(0);
  const isChinese = i18n.language.startsWith('zh');

  const displayHomePageContent = async () => {
    setHomePageContent(localStorage.getItem('home_page_content') || '');
    const res = await API.get('/api/home_page_content');
    const { success, message, data } = res.data;
    if (success) {
      let content = data;
      if (!data.startsWith('https://')) {
        content = marked.parse(data);
      }
      setHomePageContent(content);
      localStorage.setItem('home_page_content', content);

      // 如果内容是 URL，则发送主题模式
      if (data.startsWith('https://')) {
        const iframe = document.querySelector('iframe');
        if (iframe) {
          const theme = localStorage.getItem('theme-mode') || 'light';
          iframe.onload = () => {
            iframe.contentWindow.postMessage({ themeMode: theme }, '*');
            iframe.contentWindow.postMessage({ lang: i18n.language }, '*');
          };
        }
      }
    } else {
      showError(message);
      setHomePageContent('加载首页内容失败...');
    }
    setHomePageContentLoaded(true);
  };

  const handleCopyBaseURL = async () => {
    const ok = await copy(serverAddress);
    if (ok) {
      showSuccess(t('已复制到剪切板'));
    }
  };

  useEffect(() => {
    const checkNoticeAndShow = async () => {
      const lastCloseDate = localStorage.getItem('notice_close_date');
      const today = new Date().toDateString();
      if (lastCloseDate !== today) {
        try {
          const res = await API.get('/api/notice');
          const { success, data } = res.data;
          if (success && data && data.trim() !== '') {
            setNoticeVisible(true);
          }
        } catch (error) {
          console.error('获取公告失败:', error);
        }
      }
    };

    checkNoticeAndShow();
  }, []);

  useEffect(() => {
    displayHomePageContent().then();
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setEndpointIndex((prev) => (prev + 1) % endpointItems.length);
    }, 3000);
    return () => clearInterval(timer);
  }, [endpointItems.length]);

  return (
    <div className="w-full overflow-x-hidden">
      <NoticeModal
        visible={noticeVisible}
        onClose={() => setNoticeVisible(false)}
        isMobile={isMobile}
      />
      {homePageContentLoaded && homePageContent === '' ? (
        <div className="w-full overflow-x-hidden">
          {/* Hero Section */}
          <div className="w-full border-b border-semi-color-border min-h-[600px] md:min-h-[700px] lg:min-h-[800px] relative overflow-x-hidden">
            {/* 背景模糊晕染球 */}
            <div className="blur-ball blur-ball-indigo" />
            <div className="blur-ball blur-ball-teal" />
            <div className="flex items-center justify-center h-full px-4 py-20 md:py-24 lg:py-32 mt-10">
              {/* 居中内容区 */}
              <div className="flex flex-col items-center justify-center text-center max-w-6xl mx-auto">
                <div className="flex flex-col items-center justify-center mb-6 md:mb-8">
                  <h1 className={`text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-bold text-semi-color-text-0 leading-tight ${isChinese ? 'tracking-wide md:tracking-wider' : ''}`}>
                    {i18n.language === 'en' ? (
                      <>
                        Enterprise-Grade<br />
                        <span className="shine-text">AI Integration Platform</span>
                      </>
                    ) : (
                      <>
                        企业级<br />
                        <span className="shine-text">AI 集成中转平台</span>
                      </>
                    )}
                  </h1>
                  <p className="text-base md:text-lg lg:text-xl text-semi-color-text-1 mt-4 md:mt-6 max-w-3xl leading-relaxed">
                    {i18n.language === 'en' ?
                      'Unified access to 30+ AI models with enterprise-grade reliability, security, and performance. One API, unlimited possibilities.' :
                      '统一接入30+主流AI模型，提供企业级的可靠性、安全性和性能保障。一个接口，无限可能。'
                    }
                  </p>
                  {/* BASE URL 与端点选择 */}
                  <div className="flex flex-col md:flex-row items-center justify-center gap-4 w-full mt-6 md:mt-8 max-w-lg">
                    <Input
                      readonly
                      value={serverAddress}
                      className="flex-1 !rounded-full"
                      size={isMobile ? 'default' : 'large'}
                      suffix={
                        <div className="flex items-center gap-2">
                          <ScrollList bodyHeight={32} style={{ border: 'unset', boxShadow: 'unset' }}>
                            <ScrollItem
                              mode="wheel"
                              cycled={true}
                              list={endpointItems}
                              selectedIndex={endpointIndex}
                              onSelect={({ index }) => setEndpointIndex(index)}
                            />
                          </ScrollList>
                          <Button
                            type="primary"
                            onClick={handleCopyBaseURL}
                            icon={<IconCopy />}
                            className="!rounded-full"
                          />
                        </div>
                      }
                    />
                  </div>
                </div>

                {/* 操作按钮 */}
                <div className="flex flex-row gap-4 justify-center items-center">
                  <Link to="/console">
                    <Button theme="solid" type="primary" size={isMobile ? "default" : "large"} className="!rounded-3xl px-8 py-2" icon={<IconPlay />}>
                      {i18n.language === 'en' ? 'Get API Key' : '获取API密钥'}
                    </Button>
                  </Link>
                  {isDemoSiteMode && statusState?.status?.version ? (
                    <Button
                      size={isMobile ? "default" : "large"}
                      className="flex items-center !rounded-3xl px-6 py-2"
                      icon={<IconGithubLogo />}
                      onClick={() => window.open('https://github.com/QuantumNous/new-api', '_blank')}
                    >
                      {statusState.status.version}
                    </Button>
                  ) : (
                    docsLink && (
                      <Button
                        size={isMobile ? "default" : "large"}
                        className="flex items-center !rounded-3xl px-6 py-2"
                        icon={<IconFile />}
                        onClick={() => window.open(docsLink, '_blank')}
                      >
                        {t('文档')}
                      </Button>
                    )
                  )}
                </div>

                {/* 兼容软件应用列表 */}
                <div className="mt-16 md:mt-20 lg:mt-24 w-full">
                  <div className="flex items-center mb-8 md:mb-10 justify-center">
                    <Text type="tertiary" className="text-lg md:text-xl lg:text-2xl font-light">
                      {i18n.language === 'en' ? 'Compatible Applications' : '兼容应用生态'}
                    </Text>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 md:gap-6 max-w-5xl mx-auto px-4">
                    {[
                      { name: 'Kilo Code', icon: '⚡', desc: i18n.language === 'en' ? 'Code Editor' : '代码编辑器' },
                      { name: 'Roo Code', icon: '🦘', desc: i18n.language === 'en' ? 'AI Coding' : 'AI编程' },
                      { name: 'SillyTavern', icon: '🎭', desc: i18n.language === 'en' ? 'Character Chat' : '角色聊天' },
                      { name: 'OpenCode', icon: '📝', desc: i18n.language === 'en' ? 'Open Source' : '开源编程' },
                      { name: 'Claude Code', icon: '🤖', desc: i18n.language === 'en' ? 'AI Assistant' : 'AI助手' },
                      { name: 'Gemini CLI', icon: '💎', desc: i18n.language === 'en' ? 'Command Line' : '命令行工具' },
                      { name: 'Cherry Studio', icon: '🍒', desc: i18n.language === 'en' ? 'Creative Suite' : '创意套件' },
                      { name: 'ChatBox', icon: '💬', desc: i18n.language === 'en' ? 'Chat Client' : '聊天客户端' },
                      { name: 'Cline', icon: '🔧', desc: i18n.language === 'en' ? 'Dev Tools' : '开发工具' },
                      { name: 'Omate', icon: '🎯', desc: i18n.language === 'en' ? 'Automation' : '自动化工具' }
                    ].map((app, index) => (
                      <div
                        key={index}
                        className="bg-semi-color-bg-1 bg-opacity-60 backdrop-blur-sm rounded-xl p-4 border border-semi-color-border border-opacity-30 hover:border-semi-color-primary hover:border-opacity-50 transition-all duration-300 hover:transform hover:scale-105"
                      >
                        <div className="text-center">
                          <div className="text-2xl md:text-3xl mb-2">{app.icon}</div>
                          <h4 className="text-sm md:text-base font-semibold text-semi-color-text-0 mb-1 leading-tight">
                            {app.name}
                          </h4>
                          <p className="text-xs text-semi-color-text-2 leading-tight">
                            {app.desc}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="text-center mt-6 md:mt-8">
                    <Text type="tertiary" className="text-sm md:text-base">
                      {i18n.language === 'en' ?
                        'And many more applications supporting OpenAI-compatible APIs' :
                        '以及更多支持OpenAI兼容API的应用程序'
                      }
                    </Text>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Stop managing complexity Section */}
          <div className="w-full max-w-5xl mx-auto px-4 py-12">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-semi-color-text-0 mb-6">
                {i18n.language === 'en' ? 'Stop managing complexity. Start shipping features.' : '停止管理复杂性。开始交付功能。'}
              </h2>
              <p className="text-lg md:text-xl text-semi-color-text-1 max-w-3xl mx-auto">
                {i18n.language === 'en' ?
                  'Focus on your customers, not your infrastructure. Unified access to 30+ AI models with zero operational overhead.' :
                  '专注于您的客户，而不是基础设施。统一访问30+AI模型，零运营开销。'
                }
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12">
              {/* Left Column - Problems */}
              <div className="space-y-6">
                <h3 className="text-xl font-semibold text-semi-color-text-0 mb-6 text-center md:text-left">
                  {i18n.language === 'en' ? 'Traditional Challenges' : '传统挑战'}
                </h3>

                <div className="bg-semi-color-bg-1 rounded-xl p-6 border border-semi-color-border">
                  <div className="flex items-start gap-3">
                    <div className="mt-1 w-6 h-6 flex-shrink-0 text-red-500">
                      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
                      </svg>
                    </div>
                    <div>
                      <h4 className="font-semibold text-semi-color-text-0 mb-1">
                        {i18n.language === 'en' ? 'Managing 5+ provider relationships' : '管理5+供应商关系'}
                      </h4>
                      <p className="text-sm text-semi-color-text-1">
                        {i18n.language === 'en' ? 'Multiple contracts, billing systems, and support channels' : '多个合同、计费系统和支持渠道'}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="bg-semi-color-bg-1 rounded-xl p-6 border border-semi-color-border">
                  <div className="flex items-start gap-3">
                    <div className="mt-1 w-6 h-6 flex-shrink-0 text-red-500">
                      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
                      </svg>
                    </div>
                    <div>
                      <h4 className="font-semibold text-semi-color-text-0 mb-1">
                        {i18n.language === 'en' ? 'Building custom retry logic' : '构建自定义重试逻辑'}
                      </h4>
                      <p className="text-sm text-semi-color-text-1">
                        {i18n.language === 'en' ? 'Complex error handling and failover mechanisms' : '复杂的错误处理和故障转移机制'}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="bg-semi-color-bg-1 rounded-xl p-6 border border-semi-color-border">
                  <div className="flex items-start gap-3">
                    <div className="mt-1 w-6 h-6 flex-shrink-0 text-red-500">
                      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
                      </svg>
                    </div>
                    <div>
                      <h4 className="font-semibold text-semi-color-text-0 mb-1">
                        {i18n.language === 'en' ? 'Capacity and rate limits' : '容量和速率限制'}
                      </h4>
                      <p className="text-sm text-semi-color-text-1">
                        {i18n.language === 'en' ? 'Unpredictable service availability and throttling' : '不可预测的服务可用性和限流'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column - Solutions */}
              <div className="space-y-6">
                <h3 className="text-xl font-semibold text-semi-color-text-0 mb-6 text-center md:text-left">
                  {i18n.language === 'en' ? 'Our Solution' : '我们的解决方案'}
                </h3>

                <div className="bg-semi-color-bg-1 rounded-xl p-6 border border-semi-color-primary border-opacity-30 bg-gradient-to-br from-semi-color-primary/5 to-transparent">
                  <div className="flex items-start gap-3">
                    <div className="mt-1 w-6 h-6 flex-shrink-0 text-green-500">
                      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
                      </svg>
                    </div>
                    <div>
                      <h4 className="font-semibold text-semi-color-text-0 mb-1">
                        {i18n.language === 'en' ? 'Single API, single contract, unified billing' : '单一API，单一合同，统一计费'}
                      </h4>
                      <p className="text-sm text-semi-color-text-1">
                        {i18n.language === 'en' ? 'One integration point for all your AI needs' : '满足所有AI需求的单一集成点'}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="bg-semi-color-bg-1 rounded-xl p-6 border border-semi-color-primary border-opacity-30 bg-gradient-to-br from-semi-color-primary/5 to-transparent">
                  <div className="flex items-start gap-3">
                    <div className="mt-1 w-6 h-6 flex-shrink-0 text-green-500">
                      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
                      </svg>
                    </div>
                    <div>
                      <h4 className="font-semibold text-semi-color-text-0 mb-1">
                        {i18n.language === 'en' ? 'Automatic failover between providers' : '供应商间自动故障转移'}
                      </h4>
                      <p className="text-sm text-semi-color-text-1">
                        {i18n.language === 'en' ? 'Built-in redundancy and intelligent routing' : '内置冗余和智能路由'}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="bg-semi-color-bg-1 rounded-xl p-6 border border-semi-color-primary border-opacity-30 bg-gradient-to-br from-semi-color-primary/5 to-transparent">
                  <div className="flex items-start gap-3">
                    <div className="mt-1 w-6 h-6 flex-shrink-0 text-green-500">
                      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
                      </svg>
                    </div>
                    <div>
                      <h4 className="font-semibold text-semi-color-text-0 mb-1">
                        {i18n.language === 'en' ? 'Unlimited capacity with smart routing' : '智能路由的无限容量'}
                      </h4>
                      <p className="text-sm text-semi-color-text-1">
                        {i18n.language === 'en' ? 'Scale without worrying about individual provider limits' : '扩展而无需担心单个供应商限制'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* From Proof-of-Concept to Production */}
          <div className="w-full max-w-7xl space-y-12 mx-auto px-4 py-16">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-semi-color-text-0 mb-4">
                {i18n.language === 'en' ? 'From Proof-of-Concept to Production' : '从概念验证到生产环境'}
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {/* Enterprise-Grade Performance */}
              <div className="bg-semi-color-bg-1 rounded-xl p-6 border border-semi-color-border hover:border-semi-color-primary transition-all duration-300">
                <div className="w-12 h-12 bg-semi-color-primary-light-default rounded-xl flex items-center justify-center mb-4">
                  <span className="text-2xl">⚡</span>
                </div>
                <h3 className="text-lg font-semibold text-semi-color-text-0 mb-2">
                  {i18n.language === 'en' ? 'Enterprise-Grade Performance' : '企业级性能'}
                </h3>
                <p className="text-sm text-semi-color-text-1 leading-relaxed">
                  {i18n.language === 'en' ?
                    'Edge deployed, with automatic failover for best-in-class uptime.' :
                    '边缘部署，自动故障转移，确保一流的正常运行时间。'
                  }
                </p>
              </div>

              {/* High Rate Limits */}
              <div className="bg-semi-color-bg-1 rounded-xl p-6 border border-semi-color-border hover:border-semi-color-primary transition-all duration-300">
                <div className="w-12 h-12 bg-semi-color-primary-light-default rounded-xl flex items-center justify-center mb-4">
                  <span className="text-2xl">📊</span>
                </div>
                <h3 className="text-lg font-semibold text-semi-color-text-0 mb-2">
                  {i18n.language === 'en' ? 'High Rate Limits' : '高速率限制'}
                </h3>
                <p className="text-sm text-semi-color-text-1 leading-relaxed mb-2">
                  {i18n.language === 'en' ?
                    'Billions of requests and trillions of tokens, every week.' :
                    '每周数十亿请求和数万亿token。'
                  }
                </p>
                <Link to="/pricing" className="text-xs text-semi-color-primary hover:underline">
                  {i18n.language === 'en' ? 'View stats →' : '查看统计 →'}
                </Link>
              </div>

              {/* Automatic Failover */}
              <div className="bg-semi-color-bg-1 rounded-xl p-6 border border-semi-color-border hover:border-semi-color-primary transition-all duration-300">
                <div className="w-12 h-12 bg-semi-color-primary-light-default rounded-xl flex items-center justify-center mb-4">
                  <span className="text-2xl">🔄</span>
                </div>
                <h3 className="text-lg font-semibold text-semi-color-text-0 mb-2">
                  {i18n.language === 'en' ? 'Automatic Failover' : '自动故障转移'}
                </h3>
                <p className="text-sm text-semi-color-text-1 leading-relaxed mb-2">
                  {i18n.language === 'en' ?
                    'With 50+ cloud providers at your back.' :
                    '50+云供应商为您提供支持。'
                  }
                </p>
                <a href="#" className="text-xs text-semi-color-primary hover:underline">
                  {i18n.language === 'en' ? 'Learn More →' : '了解更多 →'}
                </a>
              </div>

              {/* Enterprise Performance */}
              <div className="bg-semi-color-bg-1 rounded-xl p-6 border border-semi-color-border hover:border-semi-color-primary transition-all duration-300">
                <div className="w-12 h-12 bg-semi-color-primary-light-default rounded-xl flex items-center justify-center mb-4">
                  <span className="text-2xl">🌍</span>
                </div>
                <h3 className="text-lg font-semibold text-semi-color-text-0 mb-2">
                  {i18n.language === 'en' ? 'Enterprise Performance' : '企业级性能'}
                </h3>
                <p className="text-sm text-semi-color-text-1 leading-relaxed">
                  {i18n.language === 'en' ?
                    'Deployed globally at the edge, with minimal latency.' :
                    '全球边缘部署，最小延迟。'
                  }
                </p>
              </div>

              {/* Unified Billing */}
              <div className="bg-semi-color-bg-1 rounded-xl p-6 border border-semi-color-border hover:border-semi-color-primary transition-all duration-300">
                <div className="w-12 h-12 bg-semi-color-primary-light-default rounded-xl flex items-center justify-center mb-4">
                  <span className="text-2xl">💳</span>
                </div>
                <h3 className="text-lg font-semibold text-semi-color-text-0 mb-2">
                  {i18n.language === 'en' ? 'Unified Billing' : '统一计费'}
                </h3>
                <p className="text-sm text-semi-color-text-1 leading-relaxed">
                  {i18n.language === 'en' ?
                    'Deposit credits on our platform and use them anywhere.' :
                    '在我们平台存入积分，随处使用。'
                  }
                </p>
              </div>

              {/* Compliance & Privacy */}
              <div className="bg-semi-color-bg-1 rounded-xl p-6 border border-semi-color-border hover:border-semi-color-primary transition-all duration-300">
                <div className="w-12 h-12 bg-semi-color-primary-light-default rounded-xl flex items-center justify-center mb-4">
                  <span className="text-2xl">🔒</span>
                </div>
                <h3 className="text-lg font-semibold text-semi-color-text-0 mb-2">
                  {i18n.language === 'en' ? 'Compliance & Privacy' : '合规与隐私'}
                </h3>
                <p className="text-sm text-semi-color-text-1 leading-relaxed">
                  {i18n.language === 'en' ?
                    'GDPR compliance. ZDR support.' :
                    'GDPR合规。ZDR支持。'
                  }
                </p>
              </div>

              {/* Zero-Logging Default */}
              <div className="bg-semi-color-bg-1 rounded-xl p-6 border border-semi-color-border hover:border-semi-color-primary transition-all duration-300">
                <div className="w-12 h-12 bg-semi-color-primary-light-default rounded-xl flex items-center justify-center mb-4">
                  <span className="text-2xl">🛡️</span>
                </div>
                <h3 className="text-lg font-semibold text-semi-color-text-0 mb-2">
                  {i18n.language === 'en' ? 'Zero-Logging Default' : '默认零日志'}
                </h3>
                <p className="text-sm text-semi-color-text-1 leading-relaxed">
                  {i18n.language === 'en' ?
                    'Route to providers that protect your data.' :
                    '路由到保护您数据的供应商。'
                  }
                </p>
              </div>

              {/* Unified Reporting */}
              <div className="bg-semi-color-bg-1 rounded-xl p-6 border border-semi-color-border hover:border-semi-color-primary transition-all duration-300">
                <div className="w-12 h-12 bg-semi-color-primary-light-default rounded-xl flex items-center justify-center mb-4">
                  <span className="text-2xl">📈</span>
                </div>
                <h3 className="text-lg font-semibold text-semi-color-text-0 mb-2">
                  {i18n.language === 'en' ? 'Unified Reporting' : '统一报告'}
                </h3>
                <p className="text-sm text-semi-color-text-1 leading-relaxed">
                  {i18n.language === 'en' ?
                    'View and export all API requests across all users.' :
                    '查看和导出所有用户的所有API请求。'
                  }
                </p>
              </div>
            </div>
          </div>

          {/* Ready to transform how you build with AI? */}
          <div className="w-full max-w-7xl space-y-12 mx-auto px-4 py-16">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-semi-color-text-0 mb-4">
                {i18n.language === 'en' ? 'Ready to transform how you build with AI?' : '准备好改变您构建AI的方式了吗？'}
              </h2>
              <p className="text-lg md:text-xl text-semi-color-text-1 max-w-3xl mx-auto">
                {i18n.language === 'en' ?
                  'Join thousands of companies already building with our platform.' :
                  '加入已经在使用我们平台构建的数千家公司。'
                }
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {/* Get Started */}
              <div className="bg-semi-color-bg-1 rounded-xl p-6 border border-semi-color-border hover:border-semi-color-primary transition-all duration-300 text-center">
                <div className="w-12 h-12 bg-semi-color-primary-light-default rounded-xl flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl">⚡</span>
                </div>
                <h3 className="text-lg font-semibold text-semi-color-text-0 mb-2">
                  {i18n.language === 'en' ? 'Get Started' : '开始使用'}
                </h3>
                <p className="text-sm text-semi-color-text-1 mb-4">
                  {i18n.language === 'en' ?
                    'Start with just a credit card. Upgrade when ready.' :
                    '只需信用卡即可开始。准备好时升级。'
                  }
                </p>
                <Link to="/console">
                  <Button
                    theme="outline"
                    size="small"
                    className="w-full"
                  >
                    {i18n.language === 'en' ? 'Create an API Key' : '创建API密钥'}
                  </Button>
                </Link>
              </div>

              {/* Contact Sales */}
              <div className="bg-semi-color-bg-1 rounded-xl p-6 border border-semi-color-border hover:border-semi-color-primary transition-all duration-300 text-center">
                <div className="w-12 h-12 bg-semi-color-primary-light-default rounded-xl flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl">💬</span>
                </div>
                <h3 className="text-lg font-semibold text-semi-color-text-0 mb-2">
                  {i18n.language === 'en' ? 'Contact Sales' : '联系销售'}
                </h3>
                <p className="text-sm text-semi-color-text-1 mb-4">
                  {i18n.language === 'en' ?
                    'Speak with our enterprise team' :
                    '与我们的企业团队交谈'
                  }
                </p>
                <div className="bg-semi-color-bg-2 rounded-lg p-3 border border-semi-color-border">
                  <p className="text-sm font-mono text-semi-color-text-0">
                    QQ: 248243242
                  </p>
                </div>
              </div>

              {/* Read the Docs */}
              <div className="bg-semi-color-bg-1 rounded-xl p-6 border border-semi-color-border hover:border-semi-color-primary transition-all duration-300 text-center">
                <div className="w-12 h-12 bg-semi-color-primary-light-default rounded-xl flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl">📚</span>
                </div>
                <h3 className="text-lg font-semibold text-semi-color-text-0 mb-2">
                  {i18n.language === 'en' ? 'Read the Docs' : '阅读文档'}
                </h3>
                <p className="text-sm text-semi-color-text-1 mb-4">
                  {i18n.language === 'en' ?
                    'How we help uptime & protect data' :
                    '我们如何帮助正常运行时间和保护数据'
                  }
                </p>
                {docsLink && (
                  <Button
                    theme="outline"
                    size="small"
                    className="w-full"
                    onClick={() => window.open(docsLink, '_blank')}
                  >
                    {i18n.language === 'en' ? 'Documentation' : '文档'}
                  </Button>
                )}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="overflow-x-hidden w-full">
          {homePageContent.startsWith('https://') ? (
            <iframe
              src={homePageContent}
              className="w-full h-screen border-none"
            />
          ) : (
            <div className="mt-[64px]" dangerouslySetInnerHTML={{ __html: homePageContent }} />
          )}
        </div>
      )}
    </div>
  );
};

export default Home;

