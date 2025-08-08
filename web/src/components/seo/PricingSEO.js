import React, { useEffect, useContext } from 'react';
import { StatusContext } from '../../context/Status';
import { useTranslation } from 'react-i18next';

const PricingSEO = ({ pricingData = [] }) => {
  const { i18n } = useTranslation();
  const [statusState] = useContext(StatusContext);
  const serverAddress = statusState?.status?.server_address || window.location.origin;
  const siteName = statusState?.status?.system_name || 'New API';

  useEffect(() => {
    // 生成定价页面的结构化数据
    const generatePricingStructuredData = () => {
      const isEnglish = i18n.language === 'en';
      
      // 基础产品信息
      const baseStructuredData = {
        "@context": "https://schema.org",
        "@type": "Product",
        "name": isEnglish ? "AI API Gateway Service" : "AI API网关服务",
        "description": isEnglish ? 
          "Professional AI API gateway with access to 30+ AI models including GPT-4, Claude, Gemini" :
          "专业AI API网关，接入30+AI模型包括GPT-4、Claude、Gemini",
        "url": `${serverAddress}/pricing`,
        "brand": {
          "@type": "Brand",
          "name": siteName
        },
        "category": "Software",
        "offers": []
      };

      // 如果有定价数据，添加具体的价格信息
      if (pricingData && pricingData.length > 0) {
        const offers = pricingData.map(model => ({
          "@type": "Offer",
          "name": model.name || model.id,
          "price": model.price || "0",
          "priceCurrency": "USD",
          "priceSpecification": {
            "@type": "UnitPriceSpecification",
            "price": model.price || "0",
            "priceCurrency": "USD",
            "unitText": model.unit || "per 1K tokens"
          },
          "availability": "https://schema.org/InStock",
          "seller": {
            "@type": "Organization",
            "name": siteName
          }
        }));
        
        baseStructuredData.offers = offers;
        
        // 添加聚合报价信息
        const prices = pricingData.map(model => parseFloat(model.price || 0)).filter(p => p > 0);
        if (prices.length > 0) {
          baseStructuredData.aggregateRating = {
            "@type": "AggregateOffer",
            "lowPrice": Math.min(...prices).toString(),
            "highPrice": Math.max(...prices).toString(),
            "priceCurrency": "USD",
            "offerCount": prices.length.toString()
          };
        }
      } else {
        // 默认价格信息
        baseStructuredData.offers = [
          {
            "@type": "Offer",
            "name": isEnglish ? "Free Tier" : "免费套餐",
            "price": "0",
            "priceCurrency": "USD",
            "description": isEnglish ? "Free access with limitations" : "免费使用，有限制",
            "availability": "https://schema.org/InStock"
          },
          {
            "@type": "Offer",
            "name": isEnglish ? "Enterprise Plan" : "企业计划",
            "price": "Custom",
            "priceCurrency": "USD",
            "description": isEnglish ? "Custom pricing for enterprise needs" : "企业需求定制价格",
            "availability": "https://schema.org/InStock"
          }
        ];
      }

      return baseStructuredData;
    };

    // 生成FAQ结构化数据
    const generateFAQStructuredData = () => {
      const isEnglish = i18n.language === 'en';
      
      return {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        "mainEntity": [
          {
            "@type": "Question",
            "name": isEnglish ? "What AI models are supported?" : "支持哪些AI模型？",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": isEnglish ? 
                "We support 30+ AI models including OpenAI GPT-4, Claude, Gemini, DeepSeek, Qwen, and many more." :
                "我们支持30+AI模型，包括OpenAI GPT-4、Claude、Gemini、DeepSeek、Qwen等。"
            }
          },
          {
            "@type": "Question",
            "name": isEnglish ? "How is pricing calculated?" : "价格如何计算？",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": isEnglish ? 
                "Pricing is based on token usage with transparent rates for each model. No hidden fees." :
                "价格基于token使用量，每个模型都有透明的费率，无隐藏费用。"
            }
          },
          {
            "@type": "Question",
            "name": isEnglish ? "Is there a free tier?" : "有免费套餐吗？",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": isEnglish ? 
                "Yes, we offer a free tier with limited usage to help you get started." :
                "是的，我们提供有限使用量的免费套餐，帮助您开始使用。"
            }
          },
          {
            "@type": "Question",
            "name": isEnglish ? "Do you offer enterprise discounts?" : "提供企业折扣吗？",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": isEnglish ? 
                "Yes, we offer custom pricing and discounts for enterprise customers with high volume usage." :
                "是的，我们为高使用量的企业客户提供定制价格和折扣。"
            }
          }
        ]
      };
    };

    // 清除现有的定价相关结构化数据
    const existingScripts = document.querySelectorAll('script[type="application/ld+json"][data-pricing-seo="true"]');
    existingScripts.forEach(script => script.remove());

    // 添加产品定价结构化数据
    const pricingScript = document.createElement('script');
    pricingScript.type = 'application/ld+json';
    pricingScript.setAttribute('data-pricing-seo', 'true');
    pricingScript.textContent = JSON.stringify(generatePricingStructuredData());
    document.head.appendChild(pricingScript);

    // 添加FAQ结构化数据
    const faqScript = document.createElement('script');
    faqScript.type = 'application/ld+json';
    faqScript.setAttribute('data-pricing-seo', 'true');
    faqScript.textContent = JSON.stringify(generateFAQStructuredData());
    document.head.appendChild(faqScript);

    // 添加面包屑导航结构化数据
    const breadcrumbData = {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      "itemListElement": [
        {
          "@type": "ListItem",
          "position": 1,
          "name": i18n.language === 'en' ? "Home" : "首页",
          "item": serverAddress
        },
        {
          "@type": "ListItem",
          "position": 2,
          "name": i18n.language === 'en' ? "Pricing" : "定价",
          "item": `${serverAddress}/pricing`
        }
      ]
    };

    const breadcrumbScript = document.createElement('script');
    breadcrumbScript.type = 'application/ld+json';
    breadcrumbScript.setAttribute('data-pricing-seo', 'true');
    breadcrumbScript.textContent = JSON.stringify(breadcrumbData);
    document.head.appendChild(breadcrumbScript);

    // 添加定价页面特定的meta标签
    const pricingMetas = [
      { name: 'price', content: 'Free tier available' },
      { name: 'currency', content: 'USD' },
      { property: 'product:price:amount', content: '0' },
      { property: 'product:price:currency', content: 'USD' },
      { property: 'og:type', content: 'product' },
    ];

    pricingMetas.forEach(tag => {
      // 检查是否已存在
      const existing = document.querySelector(`meta[${tag.name ? 'name' : 'property'}="${tag.name || tag.property}"][data-pricing-seo="true"]`);
      if (existing) existing.remove();

      const meta = document.createElement('meta');
      meta.setAttribute('data-pricing-seo', 'true');
      
      if (tag.name) meta.setAttribute('name', tag.name);
      if (tag.property) meta.setAttribute('property', tag.property);
      meta.setAttribute('content', tag.content);
      
      document.head.appendChild(meta);
    });

  }, [pricingData, i18n.language, serverAddress, siteName]);

  return null;
};

export default PricingSEO;
