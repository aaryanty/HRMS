from django.core.management.base import BaseCommand
from django.utils import timezone
from datetime import date
from emp.models import Employee, Attendance

class Command(BaseCommand):
    help = 'Create daily attendance records for all employees at midnight'

    def handle(self, *args, **options):
        today = date.today()
        employees = Employee.objects.all()
        
        created_count = 0
        
        for employee in employees:
            # Create attendance record with default status 'Absent' if it doesn't exist
            attendance, created = Attendance.objects.get_or_create(
                employee=employee,
                attendance_date=today,
                defaults={
                    'status': 'Absent',
                    'check_in_time': None,
                    'check_out_time': None,
                    'notes': 'Auto-created'
                }
            )
            if created:
                created_count += 1
        
        self.stdout.write(
            self.style.SUCCESS(
                f'Successfully created {created_count} attendance records for {today}'
            )
        )
