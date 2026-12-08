import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { FeatureFlagService } from '@services/app-config/feature-flag.service';
import { UserService } from '@services/user/user.service';
import { AdminNavigationComponent } from './admin-navigation.component';

describe('AdminNavigationComponent', () => {
  let component: AdminNavigationComponent;
  let fixture: ComponentFixture<AdminNavigationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminNavigationComponent],
      providers: [
        provideRouter([]),
        { provide: UserService, useValue: { isAdmin: jest.fn() } },
        { provide: FeatureFlagService, useValue: { isManualDeletionEnabled: jest.fn() } },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(AdminNavigationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should display the Admin Tasks link for an admin user', () => {
    jest.spyOn(component.userService, 'isAdmin').mockReturnValue(true);
    fixture.changeDetectorRef.markForCheck();
    fixture.detectChanges();

    const link = fixture.nativeElement.querySelector('a[href="/admin/admin-tasks"]');
    expect(link).toBeTruthy();
    expect(link.textContent.trim()).toBe('Admin Tasks');
  });

  it('should not display the Admin Tasks link for a non-admin user', () => {
    jest.spyOn(component.userService, 'isAdmin').mockReturnValue(false);
    fixture.changeDetectorRef.markForCheck();
    fixture.detectChanges();

    const link = fixture.nativeElement.querySelector('a[href="/admin/admin-tasks"]');
    expect(link).toBeNull();
  });

  it('should display Admin Tasks immediately after System configuration', () => {
    jest.spyOn(component.userService, 'isAdmin').mockReturnValue(true);
    fixture.changeDetectorRef.markForCheck();
    fixture.detectChanges();

    const links = Array.from(fixture.nativeElement.querySelectorAll('#admin-nav a')) as HTMLAnchorElement[];
    const labels = links.map((link) => link.textContent?.trim());

    expect(labels.indexOf('System configuration')).toBeGreaterThanOrEqual(0);
    expect(labels.indexOf('Admin Tasks')).toBe(labels.indexOf('System configuration') + 1);
  });

  it.each([true, false])(
    'should display Admin Tasks when manual deletion is enabled: %s',
    (isManualDeletionEnabled) => {
      jest.spyOn(component.userService, 'isAdmin').mockReturnValue(true);
      jest.spyOn(component.featureFlagService, 'isManualDeletionEnabled').mockReturnValue(isManualDeletionEnabled);

      fixture.changeDetectorRef.markForCheck();
      fixture.detectChanges();

      const link = fixture.nativeElement.querySelector('a[href="/admin/admin-tasks"]');
      expect(link).toBeTruthy();
    }
  );
});
