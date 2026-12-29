import { useState } from 'react';
import { Volume2 } from 'lucide-react';
import { notificationsOn, notificationsSupported, setNotificationsOn } from '../lib/notify';
import { play, setSoundsOn, soundsOn } from '../lib/sounds';
import { CHOICES, useTheme } from '../lib/theme';
import { Segmented } from './ds/Segmented';
import { Switch } from './ds/Switch';
import { SettingGroup, SettingRow } from './SettingRow';
import { Button } from './ui/Button';

// The settings of this browser only: nothing to save, each applies at once and is kept here.
export function AppearanceSettings() {
  const [theme, setTheme] = useTheme();
  const [sounds, setSounds] = useState(soundsOn);
  const [notifs, setNotifs] = useState(notificationsOn);
  return (
    <SettingGroup title="This browser" tip="Applied at once and kept in this browser only.">
      <SettingRow label="Theme" hint="System follows your device." hintId="setting-theme-hint">
        <Segmented label="Theme" describedBy="setting-theme-hint" options={CHOICES} value={theme} onChange={setTheme} />
      </SettingRow>
      <SettingRow label="Sounds" htmlFor="setting-sounds" hintId="setting-sounds-hint" hint="Plays when an MR arrives, a job ends, someone comments on your MR, or your action succeeds or fails.">
        <Button variant="ghost" size="sm" disabled={!sounds} onClick={() => play('arrive')}><Volume2 className="size-3.5" />Play a sample</Button>
        <Switch
          id="setting-sounds" label="Play sounds" describedBy="setting-sounds-hint" checked={sounds}
          onChange={(on) => {
            setSoundsOn(on);
            setSounds(on);
            if (on) play('done');
          }}
        />
      </SettingRow>
      {notificationsSupported() && (
        <SettingRow label="Notifications" htmlFor="setting-notifs" hintId="setting-notifs-hint" hint="Notifies you when this tab is in the background. If nothing appears, allow notifications in your browser.">
          <Switch id="setting-notifs" label="Show notifications" describedBy="setting-notifs-hint" checked={notifs} onChange={(on) => void setNotificationsOn(on).then(setNotifs)} />
        </SettingRow>
      )}
    </SettingGroup>
  );
}
