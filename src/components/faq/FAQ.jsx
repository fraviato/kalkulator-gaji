import React, { useState } from 'react';
import { FAQ as FAQ_DATA } from '../../constants/copy';

const FAQItem = ({ question, answer, isOpen, onClick }) => {
  return (
    <div className="border-b border-neutral-100 last:border-0">
      <button
        onClick={onClick}
        className="w-full py-4 flex justify-between items-center text-left"
      >
        <span className="text-sm font-medium text-neutral-800">{question}</span>
        <span className="text-neutral-400">{isOpen ? '−' : '+'}</span>
      </button>
      {isOpen && (
        <div className="pb-4">
          <p className="text-sm text-neutral-600 leading-relaxed">{answer}</p>
        </div>
      )}
    </div>
  );
};

const FAQ = () => {
  const [openIndex, setOpenIndex] = useState(null);

  return (
    <div>
      {FAQ_DATA.map((item, index) => (
        <FAQItem
          key={item.id}
          question={item.question}
          answer={item.answer}
          isOpen={openIndex === index}
          onClick={() => setOpenIndex(openIndex === index ? null : index)}
        />
      ))}
    </div>
  );
};

export default FAQ;
