import { useRef, useState } from 'react';

export function MessageInput({ disabled, onSend, onTyping }) {
  const [value, setValue] = useState('');
  const timeoutRef = useRef(null);

  const notifyTyping = (isTyping) => {
    if (onTyping) {
      onTyping(isTyping);
    }
  };

  const handleChange = (event) => {
    const nextValue = event.target.value;
    setValue(nextValue);

    notifyTyping(Boolean(nextValue.trim()));

    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    timeoutRef.current = setTimeout(() => {
      notifyTyping(false);
    }, 1200);
  };

  const handleSend = () => {
    const message = value.trim();
    if (!message || disabled) {
      return;
    }

    onSend(message);
    setValue('');
    notifyTyping(false);
  };

  const handleKeyDown = (event) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="message-input panel">
      <textarea
        rows={2}
        placeholder="Type a message..."
        value={value}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        disabled={disabled}
      />
      <button className="btn btn-primary" type="button" onClick={handleSend} disabled={disabled || !value.trim()}>
        Send
      </button>
    </div>
  );
}
