import React from 'react';
import ModelPricing from '../../components/table/ModelPricing.js';
import PricingSEO from '../../components/seo/PricingSEO.js';

const Pricing = () => (
  <div className="mt-[64px] px-2">
    <PricingSEO />
    <ModelPricing />
  </div>
);

export default Pricing;
