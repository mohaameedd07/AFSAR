from django.contrib import admin
from .models import Project, Evaluation

@admin.register(Project)
class ProjectAdmin(admin.ModelAdmin):
    list_display = ('reference', 'titre', 'structure_porteuse', 'statut')
    search_fields = ('reference', 'titre')

@admin.register(Evaluation)
class EvaluationAdmin(admin.ModelAdmin):
    list_display = ('project', 'score_final', 'date_evaluation')