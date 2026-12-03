import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  BranchRecord,
  CompanyRecord,
  DepartmentRecord,
  DesignationRecord,
  HolidayItem,
} from '../../core/models/hr.model';
import { HrWorkspaceStore } from '../../core/services/hr-workspace.store';
import { ToastService } from '../../core/services/toast.service';
import { ActionIconButtonComponent } from '../../shared/components/action-icon-button.component';
import { ExportMenuComponent } from '../../shared/components/export-menu.component';
import { WorkspaceNoticeComponent } from '../../shared/components/workspace-notice.component';
import { ConfirmationDialogComponent } from '../../shared/dialogs/confirmation-dialog.component';
import { FormModalComponent } from '../../shared/dialogs/form-modal.component';
import { DynamicDataTableComponent, TableColumn } from '../../shared/reusable-tables/dynamic-data-table.component';

type OrgTab = 'companies' | 'branches' | 'departments' | 'designations' | 'holidays';

@Component({
  selector: 'app-organization-page',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    DynamicDataTableComponent,
    WorkspaceNoticeComponent,
    ExportMenuComponent,
    FormModalComponent,
    ConfirmationDialogComponent,
    ActionIconButtonComponent,
  ],
  template: `
    <div class="page-header">
      <div>
        <h1>Organization &amp; Hierarchy</h1>
        <p>Organization → Companies → Branches → Departments → Designations → Holiday Calendar.</p>
      </div>
      <div class="page-actions">
        <app-export-menu [filename]="'org-' + tab()" [rows]="activeRows()" />
        <button type="button" class="btn-primary" (click)="openAdd()">+ Add {{ activeLabel() }}</button>
      </div>
    </div>

    <app-workspace-notice />

    <div class="tabs-row">
      <button type="button" class="tab-btn" [class.active]="tab() === 'companies'" (click)="tab.set('companies')">Companies ({{ store.companies().length }})</button>
      <button type="button" class="tab-btn" [class.active]="tab() === 'branches'" (click)="tab.set('branches')">Branches ({{ store.branches().length }})</button>
      <button type="button" class="tab-btn" [class.active]="tab() === 'departments'" (click)="tab.set('departments')">Departments ({{ store.departments().length }})</button>
      <button type="button" class="tab-btn" [class.active]="tab() === 'designations'" (click)="tab.set('designations')">Designations ({{ store.designations().length }})</button>
      <button type="button" class="tab-btn" [class.active]="tab() === 'holidays'" (click)="tab.set('holidays')">Holidays ({{ store.holidays().length }})</button>
    </div>

    @switch (tab()) {
      @case ('companies') {
        <app-dynamic-data-table title="Registered Companies" [rows]="store.companies()" [columns]="companyColumns">
          <ng-template #actions let-row>
            <div class="inline-actions">
              <app-action-icon icon="edit" label="Edit Company" tone="edit" (pressed)="editCompany(row)" />
              <app-action-icon icon="delete" label="Delete Company" tone="danger" (pressed)="askDelete(row.id, row.name)" />
            </div>
          </ng-template>
        </app-dynamic-data-table>
      }
      @case ('branches') {
        <app-dynamic-data-table title="Business Branches" [rows]="store.branches()" [columns]="branchColumns">
          <ng-template #actions let-row>
            <div class="inline-actions">
              <app-action-icon icon="edit" label="Edit Branch" tone="edit" (pressed)="editBranch(row)" />
              <app-action-icon icon="delete" label="Delete Branch" tone="danger" (pressed)="askDelete(row.id, row.name)" />
            </div>
          </ng-template>
        </app-dynamic-data-table>
      }
      @case ('departments') {
        <app-dynamic-data-table title="Departments" [rows]="store.departments()" [columns]="departmentColumns">
          <ng-template #actions let-row>
            <div class="inline-actions">
              <app-action-icon icon="edit" label="Edit Department" tone="edit" (pressed)="editDepartment(row)" />
              <app-action-icon icon="delete" label="Delete Department" tone="danger" (pressed)="askDelete(row.id, row.name)" />
            </div>
          </ng-template>
        </app-dynamic-data-table>
      }
      @case ('designations') {
        <app-dynamic-data-table title="Designations & Grades" [rows]="store.designations()" [columns]="designationColumns">
          <ng-template #actions let-row>
            <div class="inline-actions">
              <app-action-icon icon="edit" label="Edit Designation" tone="edit" (pressed)="editDesignation(row)" />
              <app-action-icon icon="delete" label="Delete Designation" tone="danger" (pressed)="askDelete(row.id, row.name)" />
            </div>
          </ng-template>
        </app-dynamic-data-table>
      }
      @case ('holidays') {
        <app-dynamic-data-table title="Holiday Calendar" [rows]="store.holidays()" [columns]="holidayColumns">
          <ng-template #actions let-row>
            <div class="inline-actions">
              <app-action-icon icon="edit" label="Edit Holiday" tone="edit" (pressed)="editHoliday(row)" />
              <app-action-icon icon="delete" label="Delete Holiday" tone="danger" (pressed)="askDelete(row.id, row.name)" />
            </div>
          </ng-template>
        </app-dynamic-data-table>
      }
    }

    <app-form-modal
      [open]="modalOpen()"
      [title]="(editingId() ? 'Edit ' : 'Add ') + activeLabel()"
      (closed)="modalOpen.set(false)"
    >
      @switch (tab()) {
        @case ('companies') {
          <form [formGroup]="companyForm" (ngSubmit)="saveCompany()" novalidate>
            <div class="form-grid">
              <div class="form-field"><label>Code</label><input type="text" formControlName="code" /></div>
              <div class="form-field"><label>Company Name</label><input type="text" formControlName="name" /></div>
              <div class="form-field"><label>GSTIN</label><input type="text" formControlName="gstin" /></div>
              <div class="form-field"><label>PAN</label><input type="text" formControlName="pan" /></div>
              <div class="form-field"><label>Workweek</label><input type="text" formControlName="workweek" /></div>
            </div>
            <div class="modal-actions">
              <button type="button" class="btn-secondary" (click)="modalOpen.set(false)">Cancel</button>
              <button type="submit" class="btn-primary">Save</button>
            </div>
          </form>
        }
        @case ('branches') {
          <form [formGroup]="branchForm" (ngSubmit)="saveBranch()" novalidate>
            <div class="form-grid">
              <div class="form-field"><label>Code</label><input type="text" formControlName="code" /></div>
              <div class="form-field"><label>Branch Name</label><input type="text" formControlName="name" /></div>
              <div class="form-field"><label>City</label><input type="text" formControlName="city" /></div>
              <div class="form-field"><label>State</label><input type="text" formControlName="state" /></div>
            </div>
            <div class="modal-actions">
              <button type="button" class="btn-secondary" (click)="modalOpen.set(false)">Cancel</button>
              <button type="submit" class="btn-primary">Save</button>
            </div>
          </form>
        }
        @case ('departments') {
          <form [formGroup]="deptForm" (ngSubmit)="saveDepartment()" novalidate>
            <div class="form-grid">
              <div class="form-field"><label>Code</label><input type="text" formControlName="code" /></div>
              <div class="form-field"><label>Department Name</label><input type="text" formControlName="name" /></div>
              <div class="form-field"><label>Head Name</label><input type="text" formControlName="headName" /></div>
              <div class="form-field"><label>Headcount</label><input type="number" formControlName="headcount" /></div>
            </div>
            <div class="modal-actions">
              <button type="button" class="btn-secondary" (click)="modalOpen.set(false)">Cancel</button>
              <button type="submit" class="btn-primary">Save</button>
            </div>
          </form>
        }
        @case ('designations') {
          <form [formGroup]="designationForm" (ngSubmit)="saveDesignation()" novalidate>
            <div class="form-grid">
              <div class="form-field"><label>Title</label><input type="text" formControlName="name" /></div>
              <div class="form-field"><label>Grade</label><input type="text" formControlName="grade" /></div>
              <div class="form-field"><label>Level</label><input type="number" formControlName="level" /></div>
            </div>
            <div class="modal-actions">
              <button type="button" class="btn-secondary" (click)="modalOpen.set(false)">Cancel</button>
              <button type="submit" class="btn-primary">Save</button>
            </div>
          </form>
        }
        @case ('holidays') {
          <form [formGroup]="holidayForm" (ngSubmit)="saveHoliday()" novalidate>
            <div class="form-grid">
              <div class="form-field"><label>Date</label><input type="date" formControlName="date" /></div>
              <div class="form-field"><label>Holiday Name</label><input type="text" formControlName="name" /></div>
              <div class="form-field">
                <label>Type</label>
                <select formControlName="type">
                  <option value="NATIONAL">National</option>
                  <option value="REGIONAL">Regional</option>
                  <option value="COMPANY">Company</option>
                </select>
              </div>
              <div class="form-field"><label>Branch Scope</label><input type="text" formControlName="branch" /></div>
            </div>
            <div class="modal-actions">
              <button type="button" class="btn-secondary" (click)="modalOpen.set(false)">Cancel</button>
              <button type="submit" class="btn-primary">Save</button>
            </div>
          </form>
        }
      }
    </app-form-modal>

    <app-confirmation-dialog
      [open]="!!deleteTarget()"
      [title]="'Delete ' + activeLabel() + '?'"
      [message]="deleteTarget() ? 'Confirm deleting ' + deleteTarget()!.label + '?' : ''"
      confirmLabel="Yes, Delete"
      [danger]="true"
      (confirmed)="confirmDelete()"
      (cancelled)="deleteTarget.set(null)"
    />
  `,
  styles: [
    `
      .modal-actions {
        margin-top: 1rem;
        display: flex;
        justify-content: flex-end;
        gap: 0.5rem;
      }
    `,
  ],
})
export class OrganizationPage {
  readonly store = inject(HrWorkspaceStore);
  private readonly fb = inject(FormBuilder);
  private readonly toast = inject(ToastService);

  readonly tab = signal<OrgTab>('companies');
  readonly modalOpen = signal(false);
  readonly editingId = signal<number | null>(null);
  readonly deleteTarget = signal<{ id: number; label: string } | null>(null);

  readonly companyColumns: TableColumn<CompanyRecord>[] = [
    { key: 'code', label: 'Code' },
    { key: 'name', label: 'Company Name' },
    { key: 'gstin', label: 'GSTIN' },
    { key: 'pan', label: 'PAN' },
    { key: 'pfNumber', label: 'PF Establishment' },
    { key: 'workweek', label: 'Workweek' },
  ];

  readonly branchColumns: TableColumn<BranchRecord>[] = [
    { key: 'code', label: 'Code' },
    { key: 'name', label: 'Branch Name' },
    { key: 'city', label: 'City' },
    { key: 'state', label: 'State' },
    { key: 'timezone', label: 'Timezone' },
  ];

  readonly departmentColumns: TableColumn<DepartmentRecord>[] = [
    { key: 'code', label: 'Code' },
    { key: 'name', label: 'Department' },
    { key: 'headName', label: 'Department Head' },
    { key: 'headcount', label: 'Headcount', align: 'right' },
  ];

  readonly designationColumns: TableColumn<DesignationRecord>[] = [
    { key: 'name', label: 'Designation Title' },
    { key: 'grade', label: 'Grade', type: 'badge' },
    { key: 'level', label: 'Hierarchy Level', align: 'right' },
  ];

  readonly holidayColumns: TableColumn<HolidayItem>[] = [
    { key: 'date', label: 'Date' },
    { key: 'name', label: 'Holiday Name' },
    { key: 'type', label: 'Type', type: 'badge' },
    { key: 'branch', label: 'Applicable Branches' },
  ];

  readonly companyForm = this.fb.nonNullable.group({
    code: ['', Validators.required],
    name: ['', Validators.required],
    gstin: ['', Validators.required],
    pan: ['', Validators.required],
    workweek: ['Mon - Fri (5 Days)', Validators.required],
  });

  readonly branchForm = this.fb.nonNullable.group({
    code: ['', Validators.required],
    name: ['', Validators.required],
    city: ['', Validators.required],
    state: ['', Validators.required],
  });

  readonly deptForm = this.fb.nonNullable.group({
    code: ['', Validators.required],
    name: ['', Validators.required],
    headName: ['', Validators.required],
    headcount: [0, [Validators.required, Validators.min(0)]],
  });

  readonly designationForm = this.fb.nonNullable.group({
    name: ['', Validators.required],
    grade: ['', Validators.required],
    level: [3, [Validators.required, Validators.min(1)]],
  });

  readonly holidayForm = this.fb.nonNullable.group({
    date: ['2027-02-19', Validators.required],
    name: ['', Validators.required],
    type: ['NATIONAL' as HolidayItem['type']],
    branch: ['All Branches', Validators.required],
  });

  activeLabel(): string {
    const map: Record<OrgTab, string> = {
      companies: 'Company',
      branches: 'Branch',
      departments: 'Department',
      designations: 'Designation',
      holidays: 'Holiday',
    };
    return map[this.tab()];
  }

  activeRows(): object[] {
    switch (this.tab()) {
      case 'companies': return this.store.companies();
      case 'branches': return this.store.branches();
      case 'departments': return this.store.departments();
      case 'designations': return this.store.designations();
      case 'holidays': return this.store.holidays();
    }
  }

  openAdd(): void {
    this.editingId.set(null);
    this.companyForm.reset({ code: '', name: '', gstin: '', pan: '', workweek: 'Mon - Fri (5 Days)' });
    this.branchForm.reset({ code: '', name: '', city: '', state: '' });
    this.deptForm.reset({ code: '', name: '', headName: '', headcount: 0 });
    this.designationForm.reset({ name: '', grade: '', level: 3 });
    this.holidayForm.reset({ date: '2027-02-19', name: '', type: 'NATIONAL', branch: 'All Branches' });
    this.modalOpen.set(true);
  }

  editCompany(row: CompanyRecord): void {
    this.editingId.set(row.id);
    this.companyForm.patchValue(row);
    this.modalOpen.set(true);
  }

  editBranch(row: BranchRecord): void {
    this.editingId.set(row.id);
    this.branchForm.patchValue(row);
    this.modalOpen.set(true);
  }

  editDepartment(row: DepartmentRecord): void {
    this.editingId.set(row.id);
    this.deptForm.patchValue(row);
    this.modalOpen.set(true);
  }

  editDesignation(row: DesignationRecord): void {
    this.editingId.set(row.id);
    this.designationForm.patchValue(row);
    this.modalOpen.set(true);
  }

  editHoliday(row: HolidayItem): void {
    this.editingId.set(row.id);
    this.holidayForm.patchValue(row);
    this.modalOpen.set(true);
  }

  saveCompany(): void {
    if (this.companyForm.invalid) {
      this.companyForm.markAllAsTouched();
      return;
    }
    const v = this.companyForm.getRawValue();
    const id = this.editingId();
    if (id) {
      this.store.updateCompany(id, { ...v, code: v.code.toUpperCase(), gstin: v.gstin.toUpperCase(), pan: v.pan.toUpperCase() });
      this.toast.success('Company updated', v.name);
    } else {
      this.store.addCompany({
        code: v.code.toUpperCase(),
        name: v.name,
        legalName: v.name,
        gstin: v.gstin.toUpperCase(),
        pan: v.pan.toUpperCase(),
        pfNumber: 'Pending Registration',
        esiNumber: 'Pending Registration',
        financialYearStart: 'April - March',
        workweek: v.workweek,
        active: true,
      });
      this.toast.success('Company added', v.name);
    }
    this.modalOpen.set(false);
  }

  saveBranch(): void {
    if (this.branchForm.invalid) {
      this.branchForm.markAllAsTouched();
      return;
    }
    const v = this.branchForm.getRawValue();
    const id = this.editingId();
    if (id) {
      this.store.updateBranch(id, { ...v, code: v.code.toUpperCase() });
      this.toast.success('Branch updated', v.name);
    } else {
      this.store.addBranch({ companyId: 1, code: v.code.toUpperCase(), name: v.name, city: v.city, state: v.state, timezone: 'Asia/Kolkata', headOffice: false });
      this.toast.success('Branch added', v.name);
    }
    this.modalOpen.set(false);
  }

  saveDepartment(): void {
    if (this.deptForm.invalid) {
      this.deptForm.markAllAsTouched();
      return;
    }
    const v = this.deptForm.getRawValue();
    const id = this.editingId();
    if (id) {
      this.store.updateDepartment(id, { ...v, code: v.code.toUpperCase() });
      this.toast.success('Department updated', v.name);
    } else {
      this.store.addDepartment({ companyId: 1, code: v.code.toUpperCase(), name: v.name, headName: v.headName, headcount: v.headcount });
      this.toast.success('Department added', v.name);
    }
    this.modalOpen.set(false);
  }

  saveDesignation(): void {
    if (this.designationForm.invalid) {
      this.designationForm.markAllAsTouched();
      return;
    }
    const v = this.designationForm.getRawValue();
    const id = this.editingId();
    if (id) {
      this.store.updateDesignation(id, v);
      this.toast.success('Designation updated', v.name);
    } else {
      this.store.addDesignation(v);
      this.toast.success('Designation added', v.name);
    }
    this.modalOpen.set(false);
  }

  saveHoliday(): void {
    if (this.holidayForm.invalid) {
      this.holidayForm.markAllAsTouched();
      return;
    }
    const v = this.holidayForm.getRawValue();
    const id = this.editingId();
    if (id) {
      this.store.updateHoliday(id, v);
      this.toast.success('Holiday updated', v.name);
    } else {
      this.store.addHoliday(v);
      this.toast.success('Holiday added', v.name);
    }
    this.modalOpen.set(false);
  }

  askDelete(id: number, label: string): void {
    this.deleteTarget.set({ id, label });
  }

  confirmDelete(): void {
    const t = this.deleteTarget();
    if (!t) return;
    switch (this.tab()) {
      case 'companies': this.store.deleteCompany(t.id); break;
      case 'branches': this.store.deleteBranch(t.id); break;
      case 'departments': this.store.deleteDepartment(t.id); break;
      case 'designations': this.store.deleteDesignation(t.id); break;
      case 'holidays': this.store.deleteHoliday(t.id); break;
    }
    this.deleteTarget.set(null);
    this.toast.success('Deleted', `${t.label} removed.`);
  }
}
