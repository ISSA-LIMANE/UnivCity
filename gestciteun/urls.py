"""
URL configuration for gestciteun project.
"""
from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static
from rest_framework_simplejwt.views import TokenRefreshView, TokenVerifyView

from citesapp.api.views import LoginView

# Définition des URL de base
urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/', include('citesapp.api.urls')),
    path('api/login/', LoginView.as_view(), name='token_obtain_pair'),
    path('api/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('api/verify/', TokenVerifyView.as_view(), name='token_verify'),
]+static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)+\
static(settings.STATIC_URL, document_root=settings.STATIC_ROOT)
