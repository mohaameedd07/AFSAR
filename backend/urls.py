# backend/urls.py
from django.contrib import admin
from django.urls import path, include

urlpatterns = [
    path('admin/', admin.site.urls),
    # On ajoute cette ligne pour connecter nos adresses d'API
    path('api/', include('core.urls')), 
]