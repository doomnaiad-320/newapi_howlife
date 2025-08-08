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

          {/* Services Section */}
          <div className="w-full py-16 md:py-20 lg:py-24 px-4">
            <div className="max-w-6xl mx-auto">
              <div className="text-center mb-12 md:mb-16">
                <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-semi-color-text-0 mb-4">
                  {i18n.language === 'en' ? 'Comprehensive AI Services' : '全方位AI服务'}
                </h2>
                <p className="text-lg md:text-xl text-semi-color-text-1 max-w-3xl mx-auto">
                  {i18n.language === 'en' ?
                    'From conversational AI to advanced analytics, we provide enterprise-ready solutions for every AI need.' :
                    '从对话AI到高级分析，我们为每一个AI需求提供企业级解决方案。'
                  }
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
                {/* 智能对话 */}
                <div className="bg-semi-color-bg-1 rounded-2xl p-6 md:p-8 border border-semi-color-border hover:border-semi-color-primary transition-all duration-300">
                  <div className="w-12 h-12 bg-semi-color-primary-light-default rounded-xl flex items-center justify-center mb-4">
                    <span className="text-2xl">💬</span>
                  </div>
                  <h3 className="text-xl md:text-2xl font-semibold text-semi-color-text-0 mb-3">
                    {i18n.language === 'en' ? 'Conversational AI' : '智能对话'}
                  </h3>
                  <p className="text-semi-color-text-1 leading-relaxed">
                    {i18n.language === 'en' ?
                      'Advanced chatbots and virtual assistants powered by GPT-4, Claude, and other leading models.' :
                      '基于GPT-4、Claude等领先模型的高级聊天机器人和虚拟助手。'
                    }
                  </p>
                </div>

                {/* 代码编辑 */}
                <div className="bg-semi-color-bg-1 rounded-2xl p-6 md:p-8 border border-semi-color-border hover:border-semi-color-primary transition-all duration-300">
                  <div className="w-12 h-12 bg-semi-color-primary-light-default rounded-xl flex items-center justify-center mb-4">
                    <span className="text-2xl">⚡</span>
                  </div>
                  <h3 className="text-xl md:text-2xl font-semibold text-semi-color-text-0 mb-3">
                    {i18n.language === 'en' ? 'Code Generation' : '代码生成'}
                  </h3>
                  <p className="text-semi-color-text-1 leading-relaxed">
                    {i18n.language === 'en' ?
                      'AI-powered code completion, debugging, and optimization across multiple programming languages.' :
                      'AI驱动的代码补全、调试和优化，支持多种编程语言。'
                    }
                  </p>
                </div>

                {/* 数据分析 */}
                <div className="bg-semi-color-bg-1 rounded-2xl p-6 md:p-8 border border-semi-color-border hover:border-semi-color-primary transition-all duration-300">
                  <div className="w-12 h-12 bg-semi-color-primary-light-default rounded-xl flex items-center justify-center mb-4">
                    <span className="text-2xl">📊</span>
                  </div>
                  <h3 className="text-xl md:text-2xl font-semibold text-semi-color-text-0 mb-3">
                    {i18n.language === 'en' ? 'Data Analytics' : '数据分析'}
                  </h3>
                  <p className="text-semi-color-text-1 leading-relaxed">
                    {i18n.language === 'en' ?
                      'Intelligent data processing, pattern recognition, and predictive analytics for business insights.' :
                      '智能数据处理、模式识别和预测分析，为业务提供深度洞察。'
                    }
                  </p>
                </div>

                {/* 内容创作 */}
                <div className="bg-semi-color-bg-1 rounded-2xl p-6 md:p-8 border border-semi-color-border hover:border-semi-color-primary transition-all duration-300">
                  <div className="w-12 h-12 bg-semi-color-primary-light-default rounded-xl flex items-center justify-center mb-4">
                    <span className="text-2xl">✍️</span>
                  </div>
                  <h3 className="text-xl md:text-2xl font-semibold text-semi-color-text-0 mb-3">
                    {i18n.language === 'en' ? 'Content Creation' : '内容创作'}
                  </h3>
                  <p className="text-semi-color-text-1 leading-relaxed">
                    {i18n.language === 'en' ?
                      'Automated content generation for marketing, documentation, and creative writing projects.' :
                      '为营销、文档和创意写作项目提供自动化内容生成。'
                    }
                  </p>
                </div>

                {/* 图像处理 */}
                <div className="bg-semi-color-bg-1 rounded-2xl p-6 md:p-8 border border-semi-color-border hover:border-semi-color-primary transition-all duration-300">
                  <div className="w-12 h-12 bg-semi-color-primary-light-default rounded-xl flex items-center justify-center mb-4">
                    <span className="text-2xl">🎨</span>
                  </div>
                  <h3 className="text-xl md:text-2xl font-semibold text-semi-color-text-0 mb-3">
                    {i18n.language === 'en' ? 'Image Generation' : '图像生成'}
                  </h3>
                  <p className="text-semi-color-text-1 leading-relaxed">
                    {i18n.language === 'en' ?
                      'AI-powered image creation, editing, and enhancement using DALL-E, Midjourney, and Stable Diffusion.' :
                      '使用DALL-E、Midjourney和Stable Diffusion进行AI图像创建、编辑和增强。'
                    }
                  </p>
                </div>

                {/* 语音处理 */}
                <div className="bg-semi-color-bg-1 rounded-2xl p-6 md:p-8 border border-semi-color-border hover:border-semi-color-primary transition-all duration-300">
                  <div className="w-12 h-12 bg-semi-color-primary-light-default rounded-xl flex items-center justify-center mb-4">
                    <span className="text-2xl">🎵</span>
                  </div>
                  <h3 className="text-xl md:text-2xl font-semibold text-semi-color-text-0 mb-3">
                    {i18n.language === 'en' ? 'Audio Processing' : '音频处理'}
                  </h3>
                  <p className="text-semi-color-text-1 leading-relaxed">
                    {i18n.language === 'en' ?
                      'Speech-to-text, text-to-speech, and audio generation capabilities for multimedia applications.' :
                      '语音转文字、文字转语音和音频生成功能，适用于多媒体应用。'
                    }
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* AI Models Section */}
          <div className="w-full py-16 md:py-20 lg:py-24 px-4 bg-semi-color-bg-1">
            <div className="max-w-6xl mx-auto">
              <div className="text-center mb-12 md:mb-16">
                <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-semi-color-text-0 mb-4">
                  {i18n.language === 'en' ? 'Leading AI Models' : '领先AI模型'}
                </h2>
                <p className="text-lg md:text-xl text-semi-color-text-1 max-w-3xl mx-auto">
                  {i18n.language === 'en' ?
                    'Access to the most advanced AI models from top providers worldwide.' :
                    '接入全球顶级供应商的最先进AI模型。'
                  }
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6 md:gap-8 lg:gap-10 max-w-5xl mx-auto">
                <div className="w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 flex items-center justify-center">
                  <Moonshot size={isMobile ? 48 : 64} />
                </div>
                <div className="w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 flex items-center justify-center">
                  <OpenAI size={isMobile ? 48 : 64} />
                </div>
                <div className="w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 flex items-center justify-center">
                  <XAI size={isMobile ? 48 : 64} />
                </div>
                <div className="w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 flex items-center justify-center">
                  <Zhipu.Color size={isMobile ? 48 : 64} />
                </div>
                <div className="w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 flex items-center justify-center">
                  <Claude.Color size={isMobile ? 48 : 64} />
                </div>
                <div className="w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 flex items-center justify-center">
                  <Gemini.Color size={isMobile ? 48 : 64} />
                </div>
                <div className="w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 flex items-center justify-center">
                  <DeepSeek.Color size={isMobile ? 48 : 64} />
                </div>
                <div className="w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 flex items-center justify-center">
                  <Qwen.Color size={isMobile ? 48 : 64} />
                </div>
                <div className="w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 flex items-center justify-center">
                  <Midjourney size={isMobile ? 48 : 64} />
                </div>
                <div className="w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 flex items-center justify-center">
                  <Suno size={isMobile ? 48 : 64} />
                </div>
                <div className="w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 flex items-center justify-center">
                  <Typography.Text className="!text-2xl sm:!text-3xl md:!text-4xl font-bold text-semi-color-primary">30+</Typography.Text>
                </div>
              </div>
            </div>
          </div>

          {/* Features Section */}
          <div className="w-full py-16 md:py-20 lg:py-24 px-4">
            <div className="max-w-6xl mx-auto">
              <div className="text-center mb-12 md:mb-16">
                <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-semi-color-text-0 mb-4">
                  {i18n.language === 'en' ? 'Enterprise Features' : '企业级特性'}
                </h2>
                <p className="text-lg md:text-xl text-semi-color-text-1 max-w-3xl mx-auto">
                  {i18n.language === 'en' ?
                    'Built for enterprise scale with advanced security, monitoring, and management capabilities.' :
                    '为企业规模构建，具备高级安全性、监控和管理功能。'
                  }
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8">
                <div className="text-center">
                  <div className="w-16 h-16 bg-semi-color-primary-light-default rounded-2xl flex items-center justify-center mx-auto mb-4">
                    <span className="text-3xl">🔒</span>
                  </div>
                  <h3 className="text-lg font-semibold text-semi-color-text-0 mb-2">
                    {i18n.language === 'en' ? 'Enterprise Security' : '企业级安全'}
                  </h3>
                  <p className="text-semi-color-text-1 text-sm">
                    {i18n.language === 'en' ? 'Advanced encryption and access control' : '高级加密和访问控制'}
                  </p>
                </div>

                <div className="text-center">
                  <div className="w-16 h-16 bg-semi-color-primary-light-default rounded-2xl flex items-center justify-center mx-auto mb-4">
                    <span className="text-3xl">📈</span>
                  </div>
                  <h3 className="text-lg font-semibold text-semi-color-text-0 mb-2">
                    {i18n.language === 'en' ? 'Real-time Analytics' : '实时分析'}
                  </h3>
                  <p className="text-semi-color-text-1 text-sm">
                    {i18n.language === 'en' ? 'Comprehensive usage monitoring' : '全面的使用监控'}
                  </p>
                </div>

                <div className="text-center">
                  <div className="w-16 h-16 bg-semi-color-primary-light-default rounded-2xl flex items-center justify-center mx-auto mb-4">
                    <span className="text-3xl">⚡</span>
                  </div>
                  <h3 className="text-lg font-semibold text-semi-color-text-0 mb-2">
                    {i18n.language === 'en' ? 'High Performance' : '高性能'}
                  </h3>
                  <p className="text-semi-color-text-1 text-sm">
                    {i18n.language === 'en' ? 'Load balancing and caching' : '负载均衡和缓存'}
                  </p>
                </div>

                <div className="text-center">
                  <div className="w-16 h-16 bg-semi-color-primary-light-default rounded-2xl flex items-center justify-center mx-auto mb-4">
                    <span className="text-3xl">🌍</span>
                  </div>
                  <h3 className="text-lg font-semibold text-semi-color-text-0 mb-2">
                    {i18n.language === 'en' ? 'Global Scale' : '全球规模'}
                  </h3>
                  <p className="text-semi-color-text-1 text-sm">
                    {i18n.language === 'en' ? 'Multi-region deployment' : '多区域部署'}
                  </p>
                </div>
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

