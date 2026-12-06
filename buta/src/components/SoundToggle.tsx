'use client';

import React, { useState } from 'react';
import { Icon } from '@/components/Icon';
import { soundManager } from '@/lib/sounds';

export default function SoundToggle() {
  const [enabled, setEnabled] = useState(true);

  function toggle() {
    soundManager.toggle();
    setEnabled(soundManager.isEnabled());
  }

  return (
    <button
      type="button"
      onClick={toggle}
      title={enabled ? 'Mute sounds' : 'Unmute sounds'}
      className="p-2 rounded-lg bg-[#fffaf0] hover:bg-[#fdeec9] text-[#4a3524]
                 hover:text-[#4a3524] transition-all text-lg leading-none"
      aria-label={enabled ? 'Mute sounds' : 'Unmute sounds'}
    >
      <Icon name={enabled ? 'sound' : 'mute'} size={20} />
    </button>
  );
}
