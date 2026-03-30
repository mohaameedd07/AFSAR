from django.contrib import admin
from .models import Project, Evaluation

@admin.register(Project)
class ProjectAdmin(admin.ModelAdmin):
    list_display = ('reference', 'date_reception', 'objet', 'structure_porteuse', 'statut')
    search_fields = ('reference', 'objet', 'structure_porteuse')
    list_filter = ('statut', 'axe_strategique')

@admin.register(Evaluation)
class EvaluationAdmin(admin.ModelAdmin):
    list_display = ('project', 'evaluateur', 'score_final', 'est_eligible', 'date_commission')
    list_filter = ('est_eligible',)