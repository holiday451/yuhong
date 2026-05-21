/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';

export const Watermark: React.FC = () => {
  // Repeating slanted watermark matching the exact screenshot "ImCustomer"
  const svgString = `
    <svg width="400" height="250" xmlns="http://www.w3.org/2000/svg">
      <style>
        .watermark-text {
          fill: rgba(180, 185, 195, 0.08);
          font-size: 15px;
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
          user-select: none;
          pointer-events: none;
        }
      </style>
      <text x="100" y="120" class="watermark-text" transform="rotate(-18 100 120)">
        ImCustomer
      </text>
    </svg>
  `;
  
  const base64Svg = btoa(unescape(encodeURIComponent(svgString.trim())));
  const backgroundImage = `url("data:image/svg+xml;base64,${base64Svg}")`;

  return (
    <div 
      className="absolute inset-0 w-full h-full pointer-events-none z-0" 
      style={{ backgroundImage, backgroundRepeat: 'repeat' }}
    />
  );
};
