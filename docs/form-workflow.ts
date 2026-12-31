import { Component, signal } from "@angular/core";
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from "@angular/forms";
import { map, timer } from "rxjs";
import { VqEmail, VqInput } from "velqora-ui";

@Component({
  selector: "app-example",
  imports: [ReactiveFormsModule, VqEmail, VqInput],
  template: `
    <form
      [formGroup]="account"
      #formDir="ngForm"
      (ngSubmit)="send(email, project)"
    >
      <vq-email
        #email
        label="Work email"
        formControlName="email"
        [required]="true"
        validationMode="submit"
        pendingText="Checking email availability…"
        hint="Use any example.com address; taken@example.com is unavailable."
      />
      <vq-input
        #project
        label="Project name"
        formControlName="project"
        [required]="true"
        [validateValue]="projectRule"
        hint="The name 'reserved' is not allowed."
      />
      <div class="actions">
        <button type="submit">Submit account</button>
        <button type="button" (click)="formDir.resetForm(); outcome.set('')">
          Reset form
        </button>
      </div>
      <p role="status" class="outcome">{{ outcome() }}</p>
    </form>
  `,
  styles: [
    `
      form {
        display: grid;
        gap: 14px;
        min-width: 0;
      }
      .actions {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
      }
      button {
        font: inherit;
        color: inherit;
        cursor: pointer;
        background: none;
        padding: 8px 12px;
        border: 1px solid currentColor;
        border-radius: 7px;
      }
      button:focus-visible {
        outline: 2px solid currentColor;
        outline-offset: 2px;
      }
      .outcome {
        margin: 0;
        font-size: 14px;
        min-height: 1.25em;
      }
    `,
  ],
})
export class Example {
  outcome = signal("");
  projectRule = (value: string) =>
    value.trim().toLowerCase() === "reserved"
      ? "Choose a different project name."
      : null;

  // Local simulation only. Replace this with your own asynchronous validator.
  // Angular cancels superseded observable subscriptions.
  account = new FormGroup({
    email: new FormControl("", {
      nonNullable: true,
      validators: [Validators.required, Validators.email],
      asyncValidators: [
        (control) => {
          const address = control.value;
          return timer(1200).pipe(
            map(() =>
              address === "taken@example.com"
                ? { unavailable: { message: "This email is unavailable." } }
                : null,
            ),
          );
        },
      ],
    }),
    project: new FormControl("", {
      nonNullable: true,
      validators: [Validators.required],
    }),
  });

  send(email: VqEmail, project: VqInput) {
    if (this.account.pending) {
      this.outcome.set("Wait for the availability check to finish.");
      return;
    }
    if (this.account.invalid) {
      this.outcome.set("Correct the highlighted field before submitting.");
      if (this.account.controls.email.invalid) email.focus();
      else if (this.account.controls.project.invalid) project.focus();
      return;
    }
    this.outcome.set("Valid form. The demo does not send account data.");
  }
}
