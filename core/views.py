from rest_framework import viewsets, status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework.permissions import AllowAny
# AJOUT de JSONParser ici pour accepter le format de React
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser 
from django.contrib.auth import authenticate
from .models import Project, Evaluation
from .serializers import ProjectSerializer, EvaluationSerializer

class ProjectViewSet(viewsets.ModelViewSet):
    queryset = Project.objects.all().order_by('-id')
    serializer_class = ProjectSerializer
    # CORRECTION : On ajoute JSONParser à la liste
    parser_classes = (JSONParser, MultiPartParser, FormParser)

class EvaluationViewSet(viewsets.ModelViewSet):
    queryset = Evaluation.objects.all()
    serializer_class = EvaluationSerializer

@api_view(['POST'])
@permission_classes([AllowAny])
def login_view(request):
    username = request.data.get('username')
    password = request.data.get('password')
    user = authenticate(username=username, password=password)
    
    if user is not None:
        return Response({
            "message": "Connexion réussie",
            "user": user.username
        }, status=status.HTTP_200_OK)
    return Response({"error": "Identifiants incorrects"}, status=status.HTTP_401_UNAUTHORIZED)