from django.core.management.base import BaseCommand
from django.contrib.auth.models import User

class Command(BaseCommand):
    help = 'Creates default superuser for Shemron Tasisat Django Admin'

    def handle(self, *args, **options):
        username = 'admin'
        email = 'admin@shemron-tasisat.ir'
        password = 'admin'

        if not User.objects.filter(username=username).exists():
            User.objects.create_superuser(username=username, email=email, password=password)
            self.stdout.write(self.style.SUCCESS(f"Superuser '{username}' created successfully (pass: {password})"))
        else:
            self.stdout.write(self.style.WARNING(f"Superuser '{username}' already exists."))
