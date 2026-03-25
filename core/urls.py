from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import ProjectViewSet, EvaluationViewSet, login_view

router = DefaultRouter()
router.register(r'projects', ProjectViewSet)
router.register(r'evaluations', EvaluationViewSet)

urlpatterns = [
    path('', include(router.urls)),
    path('login/', login_view, name='login'),
]