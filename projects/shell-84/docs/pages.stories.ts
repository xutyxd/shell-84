import { Component, computed, input, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { S84Alert } from '@xutyxd/shell-84/alert';
import { S84Badge, S84Led } from '@xutyxd/shell-84/badge';
import { S84Button, S84IconButton } from '@xutyxd/shell-84/button';
import { S84_CARD } from '@xutyxd/shell-84/card';
import { S84CopyButton } from '@xutyxd/shell-84/clipboard';
import { S84_FORM_FIELD_DIRECTIVES } from '@xutyxd/shell-84/form-field';
import { S84Icon } from '@xutyxd/shell-84/icon';
import { S84Input, S84PasswordToggle } from '@xutyxd/shell-84/input';
import { S84Meter } from '@xutyxd/shell-84/meter';
import { S84OtpInput } from '@xutyxd/shell-84/otp-input';
import { S84_TABLE } from '@xutyxd/shell-84/table';
import { S84_TABS } from '@xutyxd/shell-84/tabs';
import { S84_TOOLBAR } from '@xutyxd/shell-84/toolbar';
import preview from '../.storybook/preview';

type Flow = 'sign-in' | 'register' | 'recovery';

/** Console chassis shared by the auth screens: top bar, centred deck, footer. */
@Component({
  selector: 'bia-auth-shell',
  imports: [...S84_TOOLBAR, ...S84_CARD, S84Led],
  template: `
    <div class="bia-page">
      <s84-toolbar maxWidth="1040px">
        <span s84ToolbarBrand><span class="bia-logo">B</span> Bia</span>
        <span class="s84-label-mono bia-muted">{{ system() }}</span>
        <span s84ToolbarSpacer></span>
        <nav class="bia-flows" aria-label="Identity flows">
          @for (f of flows; track f.id) {
            <a href="#" class="bia-flow" [attr.aria-current]="f.id === flow() ? 'page' : null"
              (click)="$event.preventDefault()">{{ f.label }}</a>
          }
        </nav>
      </s84-toolbar>
      <main class="bia-main">
        <s84-card class="bia-deck">
          <s84-card-header>
            <s84-led [color]="led()" />
            <span>{{ deck() }}</span>
            <span class="bia-spacer"></span>
            <span class="s84-tabular">{{ aside() }}</span>
          </s84-card-header>
          <s84-card-content><ng-content /></s84-card-content>
          <s84-card-actions align="start"><ng-content select="[biaFooter]" /></s84-card-actions>
        </s84-card>
      </main>
      <s84-toolbar position="bottom" maxWidth="1040px">
        <span class="s84-code-sm bia-muted">BIA IDENTITY PORTAL · ORY KRATOS SELF-SERVICE</span>
        <span s84ToolbarSpacer></span>
        <span class="s84-code-sm bia-muted">NODE-TYO-01</span>
      </s84-toolbar>
    </div>
  `,
})
class AuthShell {
  readonly flow = input.required<Flow>();
  readonly deck = input.required<string>();
  readonly aside = input('KRATOS');
  readonly led = input<'primary' | 'secondary' | 'tertiary'>('primary');
  readonly flows = [
    { id: 'sign-in', label: 'SIGN IN' },
    { id: 'register', label: 'REGISTER' },
    { id: 'recovery', label: 'RECOVERY' },
  ];
  protected readonly system = computed(
    () => ({ 'sign-in': 'SYS.01 // AUTH', register: 'SYS.02 // ENROLL', recovery: 'SYS.03 // VERIFY' })[this.flow()],
  );
}

@Component({
  selector: 'bia-sign-in',
  imports: [AuthShell, S84Alert, S84Button, S84Icon, S84Input, S84PasswordToggle, ...S84_FORM_FIELD_DIRECTIVES],
  template: `
    <bia-auth-shell flow="sign-in" deck="AUTH-DECK // FLOW 8492">
      <div>
        <h1 class="s84-headline-lg bia-title">Sign in to Bia</h1>
        <p class="s84-body-md bia-muted">Insert your operator credentials or authenticate with a registered passkey.</p>
      </div>
      <s84-alert color="error" heading="ERR-401 // Credential mismatch" dismissible>
        Passphrase did not match this identifier. Retry or trigger recovery.
      </s84-alert>
      <form class="bia-form" (submit)="$event.preventDefault()">
        <s84-form-field>
          <s84-label>ID-01 // Email or identifier</s84-label>
          <input s84Input type="email" value="kenji@bia-deck.io" placeholder="operator@bia-deck.io" />
        </s84-form-field>
        <s84-form-field>
          <s84-label>KEY-02 // Passphrase</s84-label>
          <a s84LabelAside href="#">Reset passphrase</a>
          <input s84Input mono type="password" value="walkman-wm2-1983" #pass />
          <button s84PasswordToggle s84FieldAction [for]="pass"></button>
        </s84-form-field>
        <button s84-button="filled" size="lg" block type="submit">Sign In to Console</button>
      </form>
      <div class="bia-form">
        <button s84-button="tonal" color="secondary" block><s84-icon>passkey</s84-icon> Continue with Passkey (WebAuthn)</button>
        <div class="bia-row bia-row--fill">
          <button s84-button mono>GITHUB</button>
          <button s84-button mono>GOOGLE</button>
          <button s84-button mono>OIDC-SSO</button>
        </div>
      </div>
      <ng-container biaFooter>
        <span class="s84-body-md bia-muted">New operator?</span>
        <a s84-button="text" href="#">Provision identity</a>
      </ng-container>
    </bia-auth-shell>
  `,
})
class SignInPage {}

@Component({
  selector: 'bia-registration',
  imports: [AuthShell, S84Button, S84Input, S84PasswordToggle, S84Meter, ...S84_FORM_FIELD_DIRECTIVES],
  template: `
    <bia-auth-shell flow="register" deck="REG-DECK // NEW IDENTITY" aside="STEP 01/02">
      <s84-meter label="Tape index // account details" valueText="50%" [segments]="2" [value]="1" />
      <div>
        <h1 class="s84-headline-lg bia-title">Create your identity</h1>
        <p class="s84-body-md bia-muted">Register a new Ory Kratos operator profile for this workspace.</p>
      </div>
      <form class="bia-form" (submit)="$event.preventDefault()">
        <s84-form-field>
          <s84-label>ID-01 // Operator name</s84-label>
          <input s84Input value="Kenji Takahashi" />
        </s84-form-field>
        <s84-form-field>
          <s84-label>ID-02 // Work email</s84-label>
          <input s84Input type="email" value="kenji@bia-deck.io" />
        </s84-form-field>
        <s84-form-field>
          <s84-label>KEY-03 // Passphrase</s84-label>
          <input s84Input mono type="password" [value]="pass()" (input)="pass.set($any($event.target).value)" #p />
          <button s84PasswordToggle s84FieldAction [for]="p"></button>
        </s84-form-field>
        <s84-meter appearance="well" label="Passphrase tape meter" [valueText]="strength().text" [color]="strength().color"
          [segments]="4" [value]="strength().level" hint="12+ characters with mixed case, digits and a symbol." />
        <button s84-button="filled" size="lg" block type="submit">Create Identity</button>
      </form>
      <ng-container biaFooter>
        <span class="s84-body-md bia-muted">Already provisioned?</span>
        <a s84-button="text" href="#">Return to Sign In</a>
      </ng-container>
    </bia-auth-shell>
  `,
})
class RegistrationPage {
  readonly pass = signal('Braun-Walkman-1983!');
  readonly strength = computed(() => {
    const p = this.pass();
    const level = [p.length >= 12, /[a-z]/.test(p) && /[A-Z]/.test(p), /\d/.test(p), /[^\w]/.test(p)].filter(Boolean).length;
    const text = ['Empty', 'Weak', 'Fair', 'Good', 'Strong // 76-bit'][level];
    return { level, text, color: level <= 1 ? ('error' as const) : level === 2 ? ('tertiary' as const) : ('primary' as const) };
  });
}

@Component({
  selector: 'bia-recovery',
  imports: [AuthShell, S84Button, S84Badge, S84OtpInput, S84Meter, ReactiveFormsModule, ...S84_FORM_FIELD_DIRECTIVES],
  template: `
    <bia-auth-shell flow="recovery" deck="REC-DECK // CHALLENGE" aside="TTL 14:52" led="tertiary">
      <s84-meter label="Tape index // code entry" valueText="STEP 02 OF 02" [segments]="2" [value]="2" />
      <div>
        <h1 class="s84-headline-lg bia-title">Verify recovery code</h1>
        <p class="s84-body-md bia-muted">Enter the 6-digit verification code sent to <span class="s84-code-sm">kenji&#64;bia-deck.io</span>.</p>
      </div>
      <div class="bia-row">
        <s84-badge color="tertiary">Resend ready in 00:42</s84-badge>
        <span class="bia-spacer"></span>
        <button s84-button="text" size="sm" mono disabled>Resend code</button>
      </div>
      <s84-form-field>
        <s84-label>Tape-counter // 6-digit verification code</s84-label>
        <s84-otp-input [formControl]="code" />
      </s84-form-field>
      <button s84-button="filled" size="lg" block [disabled]="code.value?.length !== 6">Verify Code</button>
      <ng-container biaFooter>
        <span class="s84-body-md bia-muted">Wrong email?</span>
        <a s84-button="text" href="#">Return to Sign In</a>
      </ng-container>
    </bia-auth-shell>
  `,
})
class RecoveryPage {
  readonly code = new FormControl('48291');
}

@Component({
  selector: 'bia-account-settings',
  imports: [
    ...S84_TOOLBAR, ...S84_TABS, ...S84_CARD, ...S84_TABLE, ...S84_FORM_FIELD_DIRECTIVES,
    S84Badge, S84Led, S84Button, S84IconButton, S84Input, S84PasswordToggle, S84CopyButton, S84Icon,
  ],
  template: `
    <div class="bia-page">
      <s84-toolbar maxWidth="1040px">
        <span s84ToolbarBrand><span class="bia-logo">B</span> Bia</span>
        <span class="s84-label-mono bia-muted">SYS.04 // CONSOLE</span>
        <span s84ToolbarSpacer></span>
        <s84-badge color="primary">kenji&#64;bia-deck.io</s84-badge>
        <a s84-button="text" size="sm" mono href="#">SIGN OUT</a>
      </s84-toolbar>
      <main class="bia-main bia-main--wide">
        <s84-tab-group aria-label="Account sections">
          <span s84TabGroupAside>AAL2 VERIFIED</span>
          <s84-tab label="01 // Security & sessions">
            <div class="bia-stack">
              <div class="bia-grid">
                <s84-card>
                  <s84-card-header>
                    <span>MFA-01 // TOTP authenticator</span><span class="bia-spacer"></span>
                    <s84-badge color="primary">Armed</s84-badge>
                  </s84-card-header>
                  <s84-card-content>
                    <div class="bia-row">
                      <div class="bia-qr" aria-label="TOTP QR matrix" role="img">
                        @for (on of qr; track $index) { <span [class.on]="on"></span> }
                      </div>
                      <div>
                        <h2 s84CardTitle>Authenticator App</h2>
                        <p s84CardSubtitle>Scan matrix or copy the base32 seed into your TOTP hardware token.</p>
                      </div>
                    </div>
                    <s84-form-field>
                      <s84-label>Base32 seed key</s84-label>
                      <input s84Input mono type="password" readonly [value]="seed" #secret />
                      <button s84PasswordToggle s84FieldAction [for]="secret"></button>
                      <button s84FieldAction [s84CopyButton]="seed"></button>
                    </s84-form-field>
                  </s84-card-content>
                  <s84-card-actions><button s84-button>Rotate Seed</button></s84-card-actions>
                </s84-card>
                <s84-card>
                  <s84-card-header>
                    <span>REC-02 // Backup lookup codes</span><span class="bia-spacer"></span>
                    <span class="s84-tabular">8 REMAINING</span>
                  </s84-card-header>
                  <s84-card-content>
                    <p s84CardSubtitle>Single-use emergency codes for offline recovery. Store in a physical safe.</p>
                    <div class="bia-codes">
                      @for (c of codes; track c) { <span class="s84-code-sm">{{ c }}</span> }
                    </div>
                  </s84-card-content>
                  <s84-card-actions>
                    <button s84-button>Regenerate Set</button>
                    <button [s84CopyButton]="codes.join('\\n')" appearance="tonal" color="secondary">Copy All</button>
                  </s84-card-actions>
                </s84-card>
              </div>
              <s84-card>
                <s84-card-header>
                  <span>SES-03 // Active Kratos sessions</span><span class="bia-spacer"></span>
                  <button s84-button="tonal" color="error" size="sm">Revoke Other Sessions</button>
                </s84-card-header>
                <div class="s84-table-container">
                  <table s84-table [dataSource]="sessions">
                    <ng-container s84ColumnDef="id">
                      <th s84-header-cell *s84HeaderCellDef>Session ID</th>
                      <td s84-cell *s84CellDef="let s" class="s84-cell--mono">{{ s.id }}</td>
                    </ng-container>
                    <ng-container s84ColumnDef="device">
                      <th s84-header-cell *s84HeaderCellDef>Device / location</th>
                      <td s84-cell *s84CellDef="let s">{{ s.device }}</td>
                    </ng-container>
                    <ng-container s84ColumnDef="issued">
                      <th s84-header-cell *s84HeaderCellDef>Issued at</th>
                      <td s84-cell *s84CellDef="let s" class="s84-cell--mono s84-cell--muted">{{ s.issued }}</td>
                    </ng-container>
                    <ng-container s84ColumnDef="status">
                      <th s84-header-cell *s84HeaderCellDef>Status</th>
                      <td s84-cell *s84CellDef="let s"><s84-badge [color]="s.color">{{ s.status }}</s84-badge></td>
                    </ng-container>
                    <ng-container s84ColumnDef="action">
                      <th s84-header-cell *s84HeaderCellDef class="s84-cell--end">Action</th>
                      <td s84-cell *s84CellDef="let s" class="s84-cell--end">
                        @if (s.status === 'Current') { <span class="s84-label-mono bia-muted">ACTIVE DECK</span> }
                        @else { <button s84-button="tonal" color="error" size="sm" mono>REVOKE</button> }
                      </td>
                    </ng-container>
                    <tr s84-header-row *s84HeaderRowDef="columns"></tr>
                    <tr s84-row *s84RowDef="let row; columns: columns"></tr>
                  </table>
                </div>
              </s84-card>
            </div>
          </s84-tab>
          <s84-tab label="02 // Profile traits"><p class="bia-muted">Profile traits.</p></s84-tab>
          <s84-tab label="03 // Passkeys (2)"><p class="bia-muted">Registered passkeys.</p></s84-tab>
        </s84-tab-group>
      </main>
      <s84-toolbar position="bottom" maxWidth="1040px">
        <span class="s84-code-sm bia-muted">BIA IDENTITY PORTAL · ORY KRATOS SELF-SERVICE</span>
        <span s84ToolbarSpacer></span>
        <span class="s84-code-sm bia-muted">NODE-TYO-01</span>
      </s84-toolbar>
    </div>
  `,
})
class AccountSettingsPage {
  readonly seed = 'JBSWY3DPEHPK3PXP';
  readonly codes = ['8492-104A', '3910-88C2', '7741-02B9', '5109-64E1', '2284-91F0', '6037-45D8', '9412-73A4', '1856-39B7'];
  readonly qr = [1, 0, 1, 1, 0, 1, 0, 1, 1, 1, 0, 0, 1, 0, 1, 1];
  readonly columns = ['id', 'device', 'issued', 'status', 'action'];
  readonly sessions = [
    { id: 'ses_8c19e04a', device: 'macOS 15.2 · Firefox 133 (Tokyo, JP)', issued: '2026-12-20 12:14', status: 'Current', color: 'primary' as const },
    { id: 'ses_3a71b92f', device: 'iOS 18.1 · Safari Mobile (Osaka, JP)', issued: '2026-12-18 09:42', status: 'Expiring', color: 'tertiary' as const },
    { id: 'ses_1f04d77c', device: 'Linux 6.11 · Bia CLI (Kyoto, JP)', issued: '2026-12-15 18:05', status: 'Passkey', color: 'secondary' as const },
  ];
}

const meta = preview.meta({
  title: 'Pages/Bia identity portal',
  tags: ['!autodocs'],
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'The reference screens rebuilt with Shell 84 components only. Switch the scheme in the toolbar to see dark mode.',
      },
    },
  },
});

export const SignIn = meta.story({
  name: 'Sign in',
  render: () => ({ moduleMetadata: { imports: [SignInPage] }, template: '<bia-sign-in />' }),
});

export const Registration = meta.story({
  render: () => ({ moduleMetadata: { imports: [RegistrationPage] }, template: '<bia-registration />' }),
});

export const Recovery = meta.story({
  name: 'Recovery verification',
  render: () => ({ moduleMetadata: { imports: [RecoveryPage] }, template: '<bia-recovery />' }),
});

export const AccountSettings = meta.story({
  name: 'Account settings',
  render: () => ({ moduleMetadata: { imports: [AccountSettingsPage] }, template: '<bia-account-settings />' }),
});
