import os
from django.core.management.base import BaseCommand, CommandError
from django.contrib.auth.models import User


class Command(BaseCommand):
    help = 'Creates default superuser for Shemron Tasisat Django Admin using environment variables'

    def handle(self, *args, **options):
        username = os.getenv('DJANGO_SUPERUSER_USERNAME', 'admin').strip()
        email = os.getenv('DJANGO_SUPERUSER_EMAIL', 'admin@shemron-tasisat.ir').strip()
        password = os.getenv('DJANGO_SUPERUSER_PASSWORD', '').strip()

        if not password or len(password) < 8:
            raise CommandError(
                'DJANGO_SUPERUSER_PASSWORD environment variable must be set (minimum 8 characters).'
            )

        if not User.objects.filter(username=username).exists():
            User.objects.create_superuser(username=username, email=email, password=password)
            self.stdout.write(self.style.SUCCESS(f"Superuser '{username}' created successfully."))
        else:
            self.stdout.write(self.style.WARNING(f"Superuser '{username}' already exists."))
